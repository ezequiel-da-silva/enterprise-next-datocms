import { calculateSplitFulfillment } from "@/core/use-cases/calculate-split-fulfillment";
import { logError, logWarn } from "@/infra/observability/log-error";
import {
  applySplitFulfillmentToOrder,
  fetchOrderDropshipItems,
} from "@/infra/shopify/admin-order-fulfillment";
import { logMissingShopifyWebhookEnv } from "@/infra/shopify/log-missing-env";
import { sendPurchaseMeasurementProtocol } from "@/lib/analytics/ecommerce";
import { readShopifyWebhookEnv } from "@/lib/shopify/env";
import { isShopifyHmacValid } from "@/lib/shopify/hmac";
import { parseShopifyOrderWebhook } from "@/lib/shopify/parse-order-webhook";
import { normalizeShopDomain } from "@/lib/shopify/parse-product-webhook";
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
    logWarn("webhook.shopify.orders-paid", "Rejected: invalid HMAC");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const expectedShop = normalizeShopDomain(env.data.SHOPIFY_STORE_DOMAIN);
  const incomingShop = normalizeShopDomain(request.headers.get("x-shopify-shop-domain"));
  if (incomingShop !== expectedShop) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = rawBody.trim() ? (JSON.parse(rawBody) as Record<string, unknown>) : null;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const rawOrderId = parsed?.admin_graphql_api_id ?? parsed?.id;
  if (typeof rawOrderId !== "string" && typeof rawOrderId !== "number") {
    return NextResponse.json({ error: "Invalid order payload" }, { status: 400 });
  }

  const orderData = await fetchOrderDropshipItems(String(rawOrderId));
  let splitApplied = false;
  let boxCount = 0;

  if (orderData) {
    const plan = calculateSplitFulfillment(orderData.items);
    if (plan.requiresSplit) {
      boxCount = plan.boxes.length;
      splitApplied = await applySplitFulfillmentToOrder({
        orderGid: orderData.orderGid,
        existingNote: orderData.existingNote,
        erpNote: plan.erpNote,
      });
      if (!splitApplied) {
        logError("webhook.shopify.orders-paid", "Failed to apply split_fulfillment tag/note", {
          context: { orderGid: orderData.orderGid },
        });
      }
    }
  }

  const orderAnalytics = parseShopifyOrderWebhook(parsed);
  if (orderAnalytics) {
    await sendPurchaseMeasurementProtocol({
      transaction_id: orderAnalytics.name,
      currency: orderAnalytics.currency,
      value: orderAnalytics.totalPrice,
      items: orderAnalytics.items,
      client_id: orderAnalytics.gaClientId,
    });
  }

  return NextResponse.json({
    success: true,
    splitFulfillment: splitApplied,
    boxes: boxCount,
  });
}
