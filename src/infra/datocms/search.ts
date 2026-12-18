import { DEFAULT_APP_LOCALE, toDatoSiteLocale, type AppLocale } from "@/constants/i18n";
import { datocmsFetch } from "@/infra/datocms/client";
import { getProductPageCards } from "@/infra/datocms/get-product-pages";
import { SEARCH_CATALOG, SEARCH_LEGAL_PAGES, SEARCH_SITE } from "@/infra/datocms/queries";
import { buildSearchRecovery } from "@/infra/datocms/search-recovery";
import { catalogProductsToHits, searchStorefrontProducts } from "@/infra/shopify/catalog-search";
import { cmsPageCanonicalPath } from "@/lib/datocms/cms-page-path";
import { collectionPagePath } from "@/lib/datocms/collection-page-path";
import { productPagePath } from "@/lib/datocms/product-page-path";
import { enrichCatalogProducts } from "@/lib/datocms/resolve-products-section";
import type { SearchHit, SearchResultsPayload } from "@/lib/datocms/search-hit";
import { normalizeSearchQuery } from "@/lib/datocms/search-query";
import { shouldSkipShopifyCollectionHandle } from "@/lib/shopify/skip-collection-handle";
import { stripStega } from "react-datocms/stega";

type CatalogSearchRow = { id: string; title: string | null; shopifyHandle: string | null };

export type SearchSiteData = {
  pages: { id: string; title: string; slug: string | null }[];
  legalPages?: { id: string; title: string; slug: string | null }[];
  posts: { id: string; postTitle: string; postSlug: string | null }[];
  authors: { id: string; authorName: string; authorSlug: string | null }[];
  products?: CatalogSearchRow[];
  collections?: CatalogSearchRow[];
};

function readHandle(raw: string | null): string {
  return raw ? stripStega(raw).trim() : "";
}

const SEARCH_TAG = "datocms:search";

function pageHref(slug: string, locale: AppLocale): string {
  return cmsPageCanonicalPath(slug, locale);
}

export function mergeHits(data: SearchSiteData, locale: AppLocale): SearchHit[] {
  const seen = new Set<string>();
  const out: SearchHit[] = [];

  const push = (hit: SearchHit) => {
    if (seen.has(hit.href)) return;
    seen.add(hit.href);
    out.push(hit);
  };

  for (const p of data.pages) {
    const slug = p.slug?.trim();
    if (!slug) continue;
    push({ id: p.id, title: p.title, href: pageHref(slug, locale), kind: "page" });
  }

  for (const p of data.legalPages ?? []) {
    const slug = p.slug?.trim();
    if (!slug) continue;
    push({ id: p.id, title: p.title, href: pageHref(slug, locale), kind: "page" });
  }

  for (const p of data.posts) {
    const slug = p.postSlug?.trim();
    if (!slug) continue;
    push({
      id: p.id,
      title: p.postTitle,
      href: `/${locale}/blog/${slug}`,
      kind: "post",
    });
  }

  for (const a of data.authors) {
    const slug = a.authorSlug?.trim();
    if (!slug) continue;
    push({
      id: a.id,
      title: a.authorName,
      href: `/${locale}/blog/author/${slug}`,
      kind: "author",
    });
  }

  for (const p of data.products ?? []) {
    const handle = readHandle(p.shopifyHandle);
    if (!handle) continue;
    push({
      id: p.id,
      title: p.title?.trim() ? p.title : handle,
      href: productPagePath(locale, handle),
      kind: "product",
    });
  }

  for (const c of data.collections ?? []) {
    const handle = readHandle(c.shopifyHandle);
    if (!handle || shouldSkipShopifyCollectionHandle(handle)) continue;
    push({
      id: c.id,
      title: c.title?.trim() ? c.title : handle,
      href: collectionPagePath(locale, handle),
      kind: "collection",
    });
  }

  return out;
}

export type { SearchResultsPayload };

/**
 * Pages / posts / authors / legal only — no Dato catalog products/collections.
 * Used by the header `/api/search` hybrid preview (Shopify owns product suggestions).
 */
export async function searchEditorialSite(
  query: string,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): Promise<SearchResultsPayload> {
  const q = normalizeSearchQuery(query);
  if (q.length < 2) {
    return { hits: [] };
  }

  const result = await datocmsFetch<SearchSiteData>({
    query: SEARCH_SITE,
    variables: { q, locale: toDatoSiteLocale(locale) },
    tags: [SEARCH_TAG],
    revalidate: 120,
  });

  if ("errors" in result) {
    return { hits: [], error: result.errors[0]?.message };
  }

  const legalResult = await datocmsFetch<{
    allLegalPages: { id: string; title: string; slug: string | null }[];
  }>({
    query: SEARCH_LEGAL_PAGES,
    variables: { q, locale: toDatoSiteLocale(locale) },
    tags: [SEARCH_TAG],
    revalidate: 120,
  });

  const legalPages = "errors" in legalResult ? [] : legalResult.data.allLegalPages;
  const hits = mergeHits({ ...result.data, legalPages }, locale).filter(
    (hit) => hit.kind !== "product" && hit.kind !== "collection",
  );
  return { hits };
}

/**
 * Dato catalog collections matching `q` (header preview shows at most one).
 * Failures degrade to `[]` — collections are a bonus, never a reason to fail the preview.
 */
export async function searchCollectionHits(
  query: string,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): Promise<SearchHit[]> {
  const q = normalizeSearchQuery(query);
  if (q.length < 2) return [];

  const result = await datocmsFetch<{ products: CatalogSearchRow[]; collections: CatalogSearchRow[] }>({
    query: SEARCH_CATALOG,
    variables: { q, locale: toDatoSiteLocale(locale) },
    tags: [SEARCH_TAG],
    revalidate: 120,
  });
  if ("errors" in result) return [];

  return mergeHits(
    { pages: [], posts: [], authors: [], collections: result.data.collections },
    locale,
  );
}

/**
 * Full search results page: live Storefront products + Dato editorial + Dato collections.
 * Shopify failure degrades to editorial/collections only (never throws).
 */
export async function searchSite(
  query: string,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): Promise<SearchResultsPayload> {
  const q = normalizeSearchQuery(query);
  // Short queries skip Shopify/Dato filters but still surface bestsellers recovery.
  if (q.length < 2) {
    if (!q) return { hits: [] };
    return { hits: [], recovery: await buildSearchRecovery(locale) };
  }

  const [storefrontSettled, productPagesSettled, editorialSettled, catalogSettled] =
    await Promise.allSettled([
      searchStorefrontProducts(q, locale, 24),
      getProductPageCards(locale, false),
      searchEditorialSite(q, locale),
      datocmsFetch<{ products: CatalogSearchRow[]; collections: CatalogSearchRow[] }>({
        query: SEARCH_CATALOG,
        variables: { q, locale: toDatoSiteLocale(locale) },
        tags: [SEARCH_TAG],
        revalidate: 120,
      }),
    ]);

  const productPages = productPagesSettled.status === "fulfilled" ? productPagesSettled.value : [];
  const productHits =
    storefrontSettled.status === "fulfilled"
      ? catalogProductsToHits(enrichCatalogProducts(storefrontSettled.value, productPages), locale)
      : [];

  const editorialPayload =
    editorialSettled.status === "fulfilled" ? editorialSettled.value : { hits: [] as SearchHit[], error: "editorial unavailable" };
  const editorialHits = editorialPayload.hits ?? [];

  let collectionHits: SearchHit[] = [];
  if (catalogSettled.status === "fulfilled" && !("errors" in catalogSettled.value)) {
    collectionHits = mergeHits(
      {
        pages: [],
        posts: [],
        authors: [],
        collections: catalogSettled.value.data.collections,
      },
      locale,
    );
  }

  const hits = [...productHits, ...editorialHits, ...collectionHits];
  const storefrontFailed = storefrontSettled.status === "rejected";
  const editorialFailed =
    editorialSettled.status === "rejected" || Boolean(editorialPayload.error);
  const catalogFailed =
    catalogSettled.status === "rejected" ||
    (catalogSettled.status === "fulfilled" && "errors" in catalogSettled.value);

  if (hits.length === 0 && storefrontFailed && editorialFailed && catalogFailed) {
    return {
      hits: [],
      error: editorialPayload.error || "Search unavailable",
    };
  }

  if (hits.length === 0) {
    return { hits, recovery: await buildSearchRecovery(locale) };
  }

  return { hits };
}

export function searchRevalidateTags(): string[] {
  return [SEARCH_TAG];
}
