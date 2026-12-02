import { clientIpKey } from "@/app/api/account/account-route-utils";
import { isAppLocale, type AppLocale } from "@/constants/i18n";
import { searchCollectionHits, searchEditorialSite } from "@/infra/datocms/search";
import { buildSearchRecovery } from "@/infra/datocms/search-recovery";
import { logWarn } from "@/infra/observability/log-error";
import { checkRateLimit } from "@/infra/security/rate-limit";
import {
  predictiveProductsToHits,
  predictiveSearchProducts,
} from "@/infra/shopify/predictive-search";
import { buildPreviewSearchPayload } from "@/lib/datocms/hybrid-search";
import type { SearchResultsPayload } from "@/lib/datocms/search-hit";
import { normalizeSearchQuery } from "@/lib/datocms/search-query";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const RATE_LIMIT = { limit: 30, windowMs: 60_000 };
const GENERIC_ERROR = "unavailable";

const CACHE_IDLE = "private, max-age=60";
const CACHE_SHORT = "private, max-age=15";
const CACHE_RESULTS = "private, max-age=60";

function parseLocale(raw: string | null): AppLocale | null {
  if (!raw || !isAppLocale(raw)) return null;
  return raw;
}

/** Server-only trace of an upstream failure; never logs the raw query (PII), only its length. */
function logUpstreamFailure(source: "shopify" | "dato", reason: unknown, queryLength: number) {
  logWarn("api.search", "Upstream search failed", {
    error: reason,
    context: { source, queryLength },
  });
}

/**
 * Live search preview for the header strip.
 * Hybrid: Shopify `predictiveSearch` products + one Dato collection + Dato editorial pages.
 * Empty `q` returns best sellers as `recovery` (idle state); zero hits also return `recovery`.
 * `GET /api/search?locale=&q=`
 */
export async function GET(request: NextRequest) {
  const locale = parseLocale(request.nextUrl.searchParams.get("locale"));
  const q = normalizeSearchQuery(request.nextUrl.searchParams.get("q"));
  if (!locale) {
    return NextResponse.json({ error: "Invalid locale or query" }, { status: 400 });
  }

  const rate = await checkRateLimit(clientIpKey(request, "site-search"), RATE_LIMIT);
  if (!rate.ok) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec ?? 60) } },
    );
  }

  if (q.length < 2) {
    if (q.length === 0) {
      const recovery = await buildSearchRecovery(locale);
      return NextResponse.json({ hits: [], recovery }, { headers: { "Cache-Control": CACHE_IDLE } });
    }
    return NextResponse.json({ hits: [] }, { headers: { "Cache-Control": CACHE_SHORT } });
  }

  const [shopifySettled, editorialSettled, collectionsSettled] = await Promise.allSettled([
    predictiveSearchProducts(q, locale),
    searchEditorialSite(q, locale),
    searchCollectionHits(q, locale),
  ]);

  const productsFailed = shopifySettled.status === "rejected";
  const editorialFailed =
    editorialSettled.status === "rejected" ||
    Boolean(editorialSettled.status === "fulfilled" && editorialSettled.value.error);

  if (shopifySettled.status === "rejected") {
    logUpstreamFailure("shopify", shopifySettled.reason, q.length);
  }
  if (editorialSettled.status === "rejected") {
    logUpstreamFailure("dato", editorialSettled.reason, q.length);
  } else if (editorialSettled.value.error) {
    logUpstreamFailure("dato", new Error(editorialSettled.value.error), q.length);
  }

  const products =
    shopifySettled.status === "fulfilled"
      ? predictiveProductsToHits(shopifySettled.value, locale)
      : [];
  const editorial =
    editorialSettled.status === "fulfilled" ? (editorialSettled.value.hits ?? []) : [];
  const collections = collectionsSettled.status === "fulfilled" ? collectionsSettled.value : [];

  const built = buildPreviewSearchPayload({
    products,
    editorial,
    collections,
    productsFailed: productsFailed || undefined,
    editorialFailed: editorialFailed || undefined,
  });

  // Never expose upstream (Shopify / Dato) messages to the browser.
  if (built.error) {
    return NextResponse.json(
      { hits: [], error: GENERIC_ERROR } satisfies SearchResultsPayload,
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const payload: SearchResultsPayload = built;
  if (payload.hits.length === 0) {
    payload.recovery = await buildSearchRecovery(locale);
  }

  return NextResponse.json(payload, {
    headers: { "Cache-Control": productsFailed || editorialFailed ? CACHE_SHORT : CACHE_RESULTS },
  });
}
