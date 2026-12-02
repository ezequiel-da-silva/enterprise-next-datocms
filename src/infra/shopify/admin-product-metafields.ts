import {
  belfortObjectionsSchema,
  hormoziOfferSchema,
  normalizeRepurchaseCycle,
  parseJsonMetafield,
  shopifyProductStatusSchema,
  type ShopifyProductStatus,
  type ShopifySyncedMetafields,
} from "@/core/entities/shopify-metafields";
import { logError } from "@/infra/observability/log-error";
import { resolveAdminAccessToken } from "@/infra/shopify/admin-access-token";
import { SHOPIFY_ADMIN_API_VERSION } from "@/infra/shopify/api-version";

export type AdminProductFullSnapshot = {
  id: string;
  handle: string;
  title: string;
  description: string;
  status: ShopifyProductStatus;
  primaryCollectionHandle: string | null;
  priceRangeMin: string | null;
  currencyCode: string | null;
  variantsJson: Array<{ id: string; sku: string | null; title: string; price: string }>;
  mediaJson: Array<{ url: string; alt: string | null }>;
  metafields: ShopifySyncedMetafields;
};

const PRODUCT_FULL_QUERY = /* GraphQL */ `
  query AdminProductFull($id: ID!) {
    product(id: $id) {
      id
      handle
      title
      description
      status
      collections(first: 1) {
        nodes {
          handle
        }
      }
      priceRangeV2 {
        minVariantPrice {
          amount
          currencyCode
        }
      }
      variants(first: 50) {
        nodes {
          id
          sku
          title
          price
        }
      }
      media(first: 10) {
        nodes {
          ... on MediaImage {
            image {
              url
              altText
            }
          }
        }
      }
      ofertaHormozi: metafield(namespace: "custom", key: "oferta_hormozi") { value }
      objecoesBelfort: metafield(namespace: "custom", key: "objecoes_belfort") { value }
      cogsUsd: metafield(namespace: "custom", key: "cogs_usd") { value }
      cicloRecompraDias: metafield(namespace: "custom", key: "ciclo_recompra_dias") { value }
      pontosResgate: metafield(namespace: "custom", key: "pontos_resgate") { value }
    }
  }
`;

export async function fetchAdminProductSnapshot(
  numericOrGidProductId: string,
): Promise<AdminProductFullSnapshot | null> {
  const auth = await resolveAdminAccessToken();
  if (!auth.ok) return null;

  const gid = numericOrGidProductId.startsWith("gid://")
    ? numericOrGidProductId
    : `gid://shopify/Product/${numericOrGidProductId}`;

  const response = await fetch(
    `https://${auth.domain}/admin/api/${SHOPIFY_ADMIN_API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-Shopify-Access-Token": auth.token,
      },
      body: JSON.stringify({ query: PRODUCT_FULL_QUERY, variables: { id: gid } }),
    },
  );

  if (!response.ok) {
    logError("shopify.admin-product-metafields", "Admin GraphQL failed", {
      context: { status: response.status, gid },
    });
    return null;
  }

  const json = (await response.json()) as {
    data?: {
      product?: {
        id: string;
        handle: string;
        title: string;
        description: string;
        status: string;
        collections?: { nodes: Array<{ handle: string }> };
        priceRangeV2?: { minVariantPrice?: { amount: string; currencyCode: string } };
        variants?: { nodes: Array<{ id: string; sku: string | null; title: string; price: string }> };
        media?: { nodes: Array<{ image?: { url?: string; altText?: string | null } }> };
        ofertaHormozi?: { value?: string | null } | null;
        objecoesBelfort?: { value?: string | null } | null;
        cogsUsd?: { value?: string | null } | null;
        cicloRecompraDias?: { value?: string | null } | null;
        pontosResgate?: { value?: string | null } | null;
      } | null;
    };
  };

  const p = json.data?.product;
  if (!p) return null;

  const parsedStatus = shopifyProductStatusSchema.safeParse(p.status);
  const cogsRaw = p.cogsUsd?.value ? Number(p.cogsUsd.value) : NaN;
  const pontosRaw = p.pontosResgate?.value ? Number(p.pontosResgate.value) : NaN;

  return {
    id: p.id.replace("gid://shopify/Product/", ""),
    handle: p.handle,
    title: p.title,
    description: p.description ?? "",
    status: parsedStatus.success ? parsedStatus.data : "ACTIVE",
    primaryCollectionHandle: p.collections?.nodes[0]?.handle ?? null,
    priceRangeMin: p.priceRangeV2?.minVariantPrice?.amount ?? null,
    currencyCode: p.priceRangeV2?.minVariantPrice?.currencyCode ?? null,
    variantsJson: p.variants?.nodes ?? [],
    mediaJson: (p.media?.nodes ?? [])
      .map((m) => (m.image?.url ? { url: m.image.url, alt: m.image.altText ?? null } : null))
      .filter((m): m is { url: string; alt: string | null } => m !== null),
    metafields: {
      ofertaHormozi: parseJsonMetafield(p.ofertaHormozi?.value, hormoziOfferSchema),
      objecoesBelfort:
        parseJsonMetafield(p.objecoesBelfort?.value, belfortObjectionsSchema) ?? [],
      cogsUsd: Number.isFinite(cogsRaw) ? cogsRaw : null,
      cicloRecompraDias: normalizeRepurchaseCycle(p.cicloRecompraDias?.value),
      pontosResgate: Number.isFinite(pontosRaw) && pontosRaw >= 0 ? Math.floor(pontosRaw) : 0,
    },
  };
}
