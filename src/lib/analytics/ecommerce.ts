import { resolveMeasurementProtocolClientId } from "@/lib/analytics/ga-client-id";
import { readConsentFromCookieHeader } from "@/lib/consent/consent-cookie";

export type Ga4Item = {
  item_id: string;
  item_name: string;
  price?: number;
  quantity?: number;
  item_variant?: string;
};

/** Alias used by the client funnel helpers (`begin_checkout`, `remove_from_cart`, `view_item_list`). */
export type EcommerceItem = Ga4Item;

export type ViewItemListPayload = {
  item_list_id?: string;
  item_list_name?: string;
  items: EcommerceItem[];
};

export type EcommercePayload = {
  currency: string;
  value: number;
  items: Ga4Item[];
};

export type PurchasePayload = EcommercePayload & {
  transaction_id: string;
  /** Stable GA4 client_id from the cart (`^\d+\.\d+$`); invalid/missing → random UUID. */
  client_id?: string | null;
};

export type SelectItemPayload = ViewItemListPayload;

export type SelectContentPayload = {
  content_type: string;
  content_id: string;
  link_url?: string;
};

type Gtag = (...args: unknown[]) => void;

type Env = Record<string, string | undefined>;

const GA_EVENT_QUEUE_CAP = 20;
const GA_FLUSH_POLL_MS = 50;
const GA_FLUSH_TIMEOUT_MS = 5000;

let gaEventQueue: unknown[][] = [];
let gaFlushPollScheduled = false;

function normalizeCurrency(currency: string | null | undefined): string {
  const trimmed = currency?.trim();
  return trimmed && trimmed.length > 0 ? trimmed.toUpperCase() : "USD";
}

function isAnalyticsConsentGranted(): boolean {
  if (typeof document === "undefined") return false;
  return readConsentFromCookieHeader(document.cookie) === "granted";
}

function readWindowGtag(): Gtag | undefined {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  return typeof gtag === "function" ? gtag : undefined;
}

/** Flushes events queued while consent was granted but `gtag` had not bootstrapped yet. */
export function flushQueuedGaEvents(): void {
  if (typeof window === "undefined") return;
  if (!isAnalyticsConsentGranted()) {
    gaEventQueue = [];
    return;
  }
  const gtag = readWindowGtag();
  if (!gtag) return;
  const pending = gaEventQueue;
  gaEventQueue = [];
  for (const args of pending) {
    gtag(...args);
  }
}

function scheduleGaFlushPoll(): void {
  if (gaFlushPollScheduled || typeof window === "undefined") return;
  gaFlushPollScheduled = true;
  const started = Date.now();
  const tick = () => {
    if (!isAnalyticsConsentGranted()) {
      gaEventQueue = [];
      gaFlushPollScheduled = false;
      return;
    }
    if (readWindowGtag()) {
      flushQueuedGaEvents();
      gaFlushPollScheduled = false;
      return;
    }
    if (Date.now() - started >= GA_FLUSH_TIMEOUT_MS) {
      gaFlushPollScheduled = false;
      return;
    }
    setTimeout(tick, GA_FLUSH_POLL_MS);
  };
  setTimeout(tick, 0);
}

/**
 * Consent-aware gtag wrapper: no-op before Accept (LGPD);
 * queues briefly after grant until the GA bootstrap defines `window.gtag`.
 */
function gtagSafe(...args: unknown[]): void {
  if (typeof window === "undefined") return;
  if (!isAnalyticsConsentGranted()) return;
  const gtag = readWindowGtag();
  if (gtag) {
    flushQueuedGaEvents();
    gtag(...args);
    return;
  }
  if (gaEventQueue.length >= GA_EVENT_QUEUE_CAP) gaEventQueue.shift();
  gaEventQueue.push(args);
  scheduleGaFlushPoll();
}

/** Test helper — clears the post-consent queue between cases. */
export function resetGaEventQueueForTests(): void {
  gaEventQueue = [];
  gaFlushPollScheduled = false;
}

function withNormalizedPayload(payload: EcommercePayload): EcommercePayload {
  return {
    currency: normalizeCurrency(payload.currency),
    value: payload.value,
    items: payload.items,
  };
}

/** GA4 `view_item` — no-op without browser gtag (SSR or pre-consent). */
export function trackViewItem(payload: EcommercePayload): void {
  gtagSafe("event", "view_item", withNormalizedPayload(payload));
}

/** GA4 `add_to_cart` — no-op without browser gtag (SSR or pre-consent). */
export function trackAddToCart(payload: EcommercePayload): void {
  gtagSafe("event", "add_to_cart", withNormalizedPayload(payload));
}

/** GA4 `begin_checkout` — no-op without browser gtag (SSR or pre-consent). */
export function trackBeginCheckout(payload: EcommercePayload): void {
  gtagSafe("event", "begin_checkout", withNormalizedPayload(payload));
}

/** GA4 `view_cart` — no-op without browser gtag (SSR or pre-consent). */
export function trackViewCart(payload: EcommercePayload): void {
  gtagSafe("event", "view_cart", withNormalizedPayload(payload));
}

/** GA4 `remove_from_cart` — no-op without browser gtag (SSR or pre-consent). */
export function trackRemoveFromCart(payload: EcommercePayload): void {
  gtagSafe("event", "remove_from_cart", withNormalizedPayload(payload));
}

/** GA4 `view_item_list` — no-op without browser gtag (SSR or pre-consent). */
export function trackViewItemList(payload: ViewItemListPayload): void {
  gtagSafe("event", "view_item_list", {
    ...(payload.item_list_id ? { item_list_id: payload.item_list_id } : {}),
    ...(payload.item_list_name ? { item_list_name: payload.item_list_name } : {}),
    items: payload.items,
  });
}

/** GA4 `select_item` — list → PDP; safe on Link click (gtag uses sendBeacon / keepalive). */
export function trackSelectItem(payload: SelectItemPayload): void {
  gtagSafe("event", "select_item", {
    ...(payload.item_list_id ? { item_list_id: payload.item_list_id } : {}),
    ...(payload.item_list_name ? { item_list_name: payload.item_list_name } : {}),
    items: payload.items,
  });
}

export type SearchPayload = {
  search_term: string;
  results_count: number;
};

/** GA4 recommended `search` (+ `results_count`; 0 = zero-result analytics). No-op without gtag. */
export function trackSearch(payload: SearchPayload): void {
  const term = payload.search_term.trim();
  if (!term) return;
  gtagSafe("event", "search", {
    search_term: term,
    results_count: Math.max(0, Math.trunc(payload.results_count)),
  });
}

/** GA4 `select_content` — generic CMS / CTA click (hero primary only for now). */
export function trackSelectContent(payload: SelectContentPayload): void {
  gtagSafe("event", "select_content", {
    content_type: payload.content_type,
    content_id: payload.content_id,
    ...(payload.link_url ? { link_url: payload.link_url } : {}),
  });
}

/** GA4 `purchase` (browser) — no-op without gtag. Prefer Measurement Protocol for headless checkout. */
export function trackPurchase(payload: PurchasePayload): void {
  const normalized = withNormalizedPayload(payload);
  gtagSafe("event", "purchase", {
    ...normalized,
    transaction_id: payload.transaction_id.trim(),
  });
}

export type MeasurementProtocolResult =
  | { ok: true; skipped?: undefined }
  | { ok: true; skipped: true; reason: "missing_config" | "missing_transaction" }
  | { ok: false; status: number; body: string };

/**
 * Server-side GA4 Measurement Protocol `purchase`.
 * No-ops (skipped) when `GA_MEASUREMENT_ID` or `GA_API_SECRET` is missing — callers should still 200 Shopify.
 */
export async function sendPurchaseMeasurementProtocol(
  payload: PurchasePayload,
  env: Env = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<MeasurementProtocolResult> {
  const measurementId = env.GA_MEASUREMENT_ID?.trim().toUpperCase() ?? "";
  const apiSecret = env.GA_API_SECRET?.trim() ?? "";
  const transactionId = payload.transaction_id.trim();
  if (!measurementId || !apiSecret) {
    return { ok: true, skipped: true, reason: "missing_config" };
  }
  if (!transactionId) {
    return { ok: true, skipped: true, reason: "missing_transaction" };
  }

  const normalized = withNormalizedPayload(payload);
  const clientId = resolveMeasurementProtocolClientId(payload.client_id);

  const url = new URL("https://www.google-analytics.com/mp/collect");
  url.searchParams.set("measurement_id", measurementId);
  url.searchParams.set("api_secret", apiSecret);

  const res = await fetchImpl(url.toString(), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      events: [
        {
          name: "purchase",
          params: {
            transaction_id: transactionId,
            currency: normalized.currency,
            value: normalized.value,
            items: normalized.items,
          },
        },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    return { ok: false, status: res.status, body };
  }
  return { ok: true };
}
