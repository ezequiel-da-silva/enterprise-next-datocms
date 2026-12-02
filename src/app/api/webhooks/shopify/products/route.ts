import { syncProductSnapshotToDato } from "@/infra/datocms/sync-product-page";
import { logError, logWarn } from "@/infra/observability/log-error";
import { fetchAdminProductSnapshot } from "@/infra/shopify/admin-product-metafields";
import { logMissingShopifyWebhookEnv } from "@/infra/shopify/log-missing-env";
import { SHOPIFY_CATALOG_TAG, shopifyProductTag } from "@/lib/shopify/cache-tags";
import { readShopifyWebhookEnv } from "@/lib/shopify/env";
import { isShopifyHmacValid } from "@/lib/shopify/hmac";
import {
  normalizeShopDomain,
  parseShopifyProductWebhook,
} from "@/lib/shopify/parse-product-webhook";
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const env = readShopifyWebhookEnv();
  if (!env.ok) {
    logMissingShopifyWebhookEnv(env.missing);
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const rawBody = await request.text();
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET?.trim() || env.data.SHOPIFY_API_SECRET_KEY;

  if (!isShopifyHmacValid(rawBody, request.headers.get("x-shopify-hmac-sha256"), secret)) {
    logWarn("webhook.shopify.products", "Rejected: invalid HMAC");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const expectedShop = normalizeShopDomain(env.data.SHOPIFY_STORE_DOMAIN);
  const incomingShop = normalizeShopDomain(request.headers.get("x-shopify-shop-domain"));
  if (incomingShop !== expectedShop) {
    logWarn("webhook.shopify.products", "Rejected: shop domain mismatch");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let parsed: unknown;
  try {
    parsed = rawBody.trim() ? JSON.parse(rawBody) : null;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const webhookProduct = parseShopifyProductWebhook(parsed);
  if (!webhookProduct) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const snapshot = await fetchAdminProductSnapshot(webhookProduct.id);
  if (!snapshot) {
    logError("webhook.shopify.products", "Failed to fetch Admin product snapshot", {
      context: { productId: webhookProduct.id, handle: webhookProduct.handle },
    });
    return NextResponse.json({ error: "Admin lookup failed" }, { status: 502 });
  }

  const syncResult = await syncProductSnapshotToDato(snapshot);
  if (!syncResult.ok) {
    if (syncResult.reason === "not_configured") {
      return NextResponse.json({ error: "DatoCMS CMA not configured" }, { status: 500 });
    }
    logError("webhook.shopify.products", "DatoCMS CMA sync failed", {
      context: { handle: snapshot.handle, status: snapshot.status },
    });
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }

  revalidateTag(shopifyProductTag(snapshot.handle), { expire: 0 });
  revalidateTag(SHOPIFY_CATALOG_TAG, { expire: 0 });

  return NextResponse.json({
    success: true,
    handle: snapshot.handle,
    status: snapshot.status,
    datoId: syncResult.id,
  });
}
