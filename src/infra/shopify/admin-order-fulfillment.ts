import type { DropshipOrderItem } from "@/core/use-cases/calculate-split-fulfillment";
import { logError } from "@/infra/observability/log-error";
import { resolveAdminAccessToken } from "@/infra/shopify/admin-access-token";
import { SHOPIFY_ADMIN_API_VERSION } from "@/infra/shopify/api-version";

const ORDER_DROPSHIP_DATA_QUERY = /* GraphQL */ `
  query OrderDropshipItems($id: ID!) {
    order(id: $id) {
      id
      name
      note
      tags
      lineItems(first: 100) {
        nodes {
          sku
          title
          quantity
          requiresShipping
          product {
            tags
            cogsUsd: metafield(namespace: "custom", key: "cogs_usd") {
              value
            }
          }
          variant {
            inventoryItem {
              tracked
            }
          }
        }
      }
    }
  }
`;

const TAGS_ADD_MUTATION = /* GraphQL */ `
  mutation AddSplitTag($id: ID!, $tags: [String!]!) {
    tagsAdd(id: $id, tags: $tags) {
      node { id }
      userErrors { field message }
    }
  }
`;

const ORDER_UPDATE_NOTE_MUTATION = /* GraphQL */ `
  mutation UpdateOrderSplitNote($input: OrderInput!) {
    orderUpdate(input: $input) {
      order { id note }
      userErrors { field message }
    }
  }
`;

async function adminGraphql<T>(
  query: string,
  variables: Record<string, unknown>,
): Promise<T | null> {
  const auth = await resolveAdminAccessToken();
  if (!auth.ok) return null;

  const response = await fetch(
    `https://${auth.domain}/admin/api/${SHOPIFY_ADMIN_API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-Shopify-Access-Token": auth.token,
      },
      body: JSON.stringify({ query, variables }),
    },
  );
  if (!response.ok) {
    logError("shopify.admin-order-fulfillment", "Admin GraphQL error", {
      context: { status: response.status },
    });
    return null;
  }
  return (await response.json()) as T;
}

export async function fetchOrderDropshipItems(numericOrGidOrderId: string): Promise<{
  orderGid: string;
  existingNote: string;
  existingTags: string[];
  items: DropshipOrderItem[];
} | null> {
  const orderGid = numericOrGidOrderId.startsWith("gid://")
    ? numericOrGidOrderId
    : `gid://shopify/Order/${numericOrGidOrderId}`;

  const json = await adminGraphql<{
    data?: {
      order?: {
        id: string;
        note: string | null;
        tags: string[];
        lineItems: {
          nodes: Array<{
            sku: string | null;
            title: string;
            quantity: number;
            requiresShipping: boolean;
            product?: {
              tags: string[];
              cogsUsd?: { value?: string | null } | null;
            } | null;
            variant?: {
              inventoryItem?: { tracked?: boolean | null } | null;
            } | null;
          }>;
        };
      } | null;
    };
  }>(ORDER_DROPSHIP_DATA_QUERY, { id: orderGid });

  const order = json?.data?.order;
  if (!order) return null;

  const items: DropshipOrderItem[] = order.lineItems.nodes
    .filter((line) => line.requiresShipping)
    .map((line, index) => {
      const trackedLocally = line.variant?.inventoryItem?.tracked === true;
      const hasLocalTag = (line.product?.tags ?? []).some(
        (t) => t.toLowerCase() === "estoque_local",
      );
      const cogsParsed = line.product?.cogsUsd?.value ? Number(line.product.cogsUsd.value) : 0;

      return {
        sku: line.sku?.trim() || `NO-SKU-${index + 1}`,
        title: line.title,
        quantity: line.quantity,
        cogsUsd: Number.isFinite(cogsParsed) && cogsParsed > 0 ? cogsParsed : 0,
        isDropshipping: !trackedLocally && !hasLocalTag,
      };
    });

  return {
    orderGid: order.id,
    existingNote: order.note ?? "",
    existingTags: order.tags ?? [],
    items,
  };
}

export async function applySplitFulfillmentToOrder(params: {
  orderGid: string;
  existingNote: string;
  erpNote: string;
}): Promise<boolean> {
  const tagRes = await adminGraphql<{
    data?: { tagsAdd?: { userErrors?: Array<{ message: string }> } };
  }>(TAGS_ADD_MUTATION, {
    id: params.orderGid,
    tags: ["split_fulfillment"],
  });

  if (!tagRes || (tagRes.data?.tagsAdd?.userErrors?.length ?? 0) > 0) {
    logError("shopify.admin-order-fulfillment", "tagsAdd failed", {
      context: {
        orderGid: params.orderGid,
        errors: (tagRes?.data?.tagsAdd?.userErrors ?? []).map((e) => e.message).join("; "),
      },
    });
    return false;
  }

  const alreadyHasSplitNote = params.existingNote.includes(
    "[SPLIT FULFILLMENT - REMESSA CONFORME]",
  );
  const mergedNote = alreadyHasSplitNote
    ? params.existingNote
    : [params.existingNote.trim(), params.erpNote].filter(Boolean).join("\n\n");

  const noteRes = await adminGraphql<{
    data?: { orderUpdate?: { userErrors?: Array<{ message: string }> } };
  }>(ORDER_UPDATE_NOTE_MUTATION, {
    input: { id: params.orderGid, note: mergedNote },
  });

  if (!noteRes || (noteRes.data?.orderUpdate?.userErrors?.length ?? 0) > 0) {
    logError("shopify.admin-order-fulfillment", "orderUpdate note failed", {
      context: {
        orderGid: params.orderGid,
        errors: (noteRes?.data?.orderUpdate?.userErrors ?? []).map((e) => e.message).join("; "),
      },
    });
    return false;
  }

  return true;
}
