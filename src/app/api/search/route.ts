import { clientIpKey } from "@/app/api/account/account-route-utils";
import { isAppLocale, type AppLocale } from "@/constants/i18n";
import { getProductsIndexPage, productsIndexPath } from "@/infra/datocms/get-products-index-page";
import { searchEditorialSite } from "@/infra/datocms/search";
import { catalogProductsToHits } from "@/infra/shopify/catalog-search";
import { getStorefrontBestSellers } from "@/infra/shopify/storefront";
import { checkRateLimit } from "@/infra/security/rate-limit";
import {
  predictiveProductsToHits,
  predictiveSearchProducts,
} from "@/infra/shopify/predictive-search";
import { buildPreviewSearchPayload } from "@/lib/datocms/hybrid-search";
import type { SearchRecovery, SearchResultsPayload } from "@/lib/datocms/search-hit";
import { normalizeSearchQuery } from "@/lib/datocms/search-query";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const RATE_LIMIT = { limit: 40, windowMs: 60_000 };
const GENERIC_ERROR = "unavailable";
function parseLocale(raw: string | null): AppLocale | null {
  if (!raw || !isAppLocale(raw)) return null;
  return raw;
}

/** 3 best sellers + main catalog link; any failure degrades to the catalog link only. */
async function buildRecovery(locale: AppLocale): Promise<SearchRecovery> {
  const [productsSettled, pageSettled] = await Promise.allSettled([
    getStorefrontBestSellers(locale, 3),
    getProductsIndexPage(locale, false),
  ]);
  const products =
    productsSettled.status === "fulfilled"
      ? catalogProductsToHits(productsSettled.value, locale)
      : [];
  const page = pageSettled.status === "fulfilled" ? pageSettled.value : null;
  return { products, href: productsIndexPath(locale, page) };
}

/**
 * Live search preview for the header strip.
 * Hybrid: Shopify `predictiveSearch` products + DatoCMS editorial pages.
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
    return NextResponse.json({ hits: [] }, { headers: { "Cache-Control": "private, max-age=15" } });
  }

  const [shopifySettled, editorialSettled] = await Promise.allSettled([
    predictiveSearchProducts(q, locale),
    searchEditorialSite(q, locale),
  ]);

  const productsFailed = shopifySettled.status === "rejected";
  const editorialFailed = editorialSettled.status === "rejected";

  const products =
    shopifySettled.status === "fulfilled"
      ? predictiveProductsToHits(shopifySettled.value, locale)
      : [];
  const editorial =
    editorialSettled.status === "fulfilled" ? (editorialSettled.value.hits ?? []) : [];
  const built = buildPreviewSearchPayload({
    products,
    editorial,
    productsFailed: productsFailed || undefined,
    editorialFailed:
      editorialFailed ||
      Boolean(editorialSettled.status === "fulfilled" && editorialSettled.value.error),
  });

  // Never expose upstream (Shopify / Dato) messages to the browser.
  const payload: SearchResultsPayload = built.error
    ? { hits: [], error: GENERIC_ERROR }
    : built;

  if (!payload.error && payload.hits.length === 0) {
    payload.recovery = await buildRecovery(locale);
  }

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "private, max-age=30" },
  });
}
