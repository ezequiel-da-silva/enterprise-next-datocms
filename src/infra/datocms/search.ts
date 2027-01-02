import { DEFAULT_APP_LOCALE, toDatoSiteLocale, type AppLocale } from "@/constants/i18n";
import { CDA_REVALIDATE_SECONDS, cdaFetchCache } from "@/infra/datocms/cda-fetch-cache";
import { datocmsFetch } from "@/infra/datocms/client";
import { getProductPageCards } from "@/infra/datocms/get-product-pages";
import {
  SEARCH_COLLECTIONS_INDEX,
  SEARCH_EDITORIAL_INDEX,
  SEARCH_LEGAL_INDEX,
} from "@/infra/datocms/queries";
import { buildSearchRecovery } from "@/infra/datocms/search-recovery";
import { catalogProductsToHits, searchStorefrontProducts } from "@/infra/shopify/catalog-search";
import { cmsPageCanonicalPath } from "@/lib/datocms/cms-page-path";
import { collectionPagePath } from "@/lib/datocms/collection-page-path";
import { productPagePath } from "@/lib/datocms/product-page-path";
import { enrichCatalogProducts } from "@/lib/datocms/resolve-products-section";
import { DATOCMS_CACHE_TAGS } from "@/lib/datocms/revalidate-tags";
import type { SearchHit, SearchResultsPayload } from "@/lib/datocms/search-hit";
import { normalizeSearchQuery, normalizeSearchQueryForMatch } from "@/lib/datocms/search-query";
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

const EDITORIAL_SEARCH_TAGS: string[] = [
  DATOCMS_CACHE_TAGS.search,
  DATOCMS_CACHE_TAGS.page,
  DATOCMS_CACHE_TAGS.blog,
  DATOCMS_CACHE_TAGS.legal,
];

const COLLECTION_SEARCH_TAGS: string[] = [
  DATOCMS_CACHE_TAGS.search,
  DATOCMS_CACHE_TAGS.collection,
];

function pageHref(slug: string, locale: AppLocale): string {
  return cmsPageCanonicalPath(slug, locale);
}

/**
 * Filtra hits do índice em cache (diacritic- e case-insensitive) por título e slug/handle.
 * Todos os tokens do termo devem corresponder ao título ou ao slug/caminho do hit.
 */
export function filterSearchHits(hits: SearchHit[], query: string): SearchHit[] {
  const normalized = normalizeSearchQueryForMatch(query).toLowerCase();
  if (normalized.length < 2) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  return hits.filter((hit) => {
    const titleNorm = normalizeSearchQueryForMatch(hit.title).toLowerCase();
    const lastSegment = hit.href.split("/").filter(Boolean).pop() ?? "";
    const slugNorm = normalizeSearchQueryForMatch(lastSegment).toLowerCase();
    const slugSpaced = slugNorm.replace(/[-_]+/g, " ");
    const haystack = `${titleNorm} ${slugNorm} ${slugSpaced}`;
    return tokens.every((token) => haystack.includes(token));
  });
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

async function getEditorialSearchIndex(
  locale: AppLocale,
): Promise<{ hits: SearchHit[]; error?: string }> {
  const datoLocale = toDatoSiteLocale(locale);
  const cacheOpts = cdaFetchCache({
    includeDrafts: false,
    tags: EDITORIAL_SEARCH_TAGS,
    revalidate: CDA_REVALIDATE_SECONDS,
  });

  const [editorialResult, legalResult] = await Promise.all([
    datocmsFetch<SearchSiteData>({
      query: SEARCH_EDITORIAL_INDEX,
      variables: { locale: datoLocale },
      ...cacheOpts,
    }),
    datocmsFetch<{ allLegalPages: { id: string; title: string; slug: string | null }[] }>({
      query: SEARCH_LEGAL_INDEX,
      variables: { locale: datoLocale },
      ...cacheOpts,
    }),
  ]);

  if ("errors" in editorialResult) {
    return { hits: [], error: editorialResult.errors[0]?.message };
  }

  const legalPages = "errors" in legalResult ? [] : legalResult.data.allLegalPages;
  const hits = mergeHits({ ...editorialResult.data, legalPages }, locale).filter(
    (hit) => hit.kind !== "product" && hit.kind !== "collection",
  );
  return { hits };
}

async function getCollectionsSearchIndex(
  locale: AppLocale,
): Promise<{ hits: SearchHit[]; error?: string }> {
  const result = await datocmsFetch<{ collections: CatalogSearchRow[] }>({
    query: SEARCH_COLLECTIONS_INDEX,
    variables: { locale: toDatoSiteLocale(locale) },
    ...cdaFetchCache({
      includeDrafts: false,
      tags: COLLECTION_SEARCH_TAGS,
      revalidate: CDA_REVALIDATE_SECONDS,
    }),
  });

  if ("errors" in result) {
    return { hits: [], error: result.errors[0]?.message };
  }

  const hits = mergeHits(
    { pages: [], posts: [], authors: [], collections: result.data.collections },
    locale,
  );
  return { hits };
}

/**
 * Pages / posts / authors / legal only — no Dato catalog products/collections.
 * Used by the header `/api/search` hybrid preview (Shopify owns product suggestions).
 * Reads a locale-only 24h-cached DatoCMS index and filters in memory.
 */
export async function searchEditorialSite(
  query: string,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): Promise<SearchResultsPayload> {
  const q = normalizeSearchQuery(query);
  if (q.length < 2) {
    return { hits: [] };
  }

  const index = await getEditorialSearchIndex(locale);
  if (index.error) {
    return { hits: [], error: index.error };
  }

  return { hits: filterSearchHits(index.hits, q) };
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

  const index = await getCollectionsSearchIndex(locale);
  if (index.error) return [];

  return filterSearchHits(index.hits, q);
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

  const [storefrontSettled, productPagesSettled, editorialSettled, collectionsSettled] =
    await Promise.allSettled([
      searchStorefrontProducts(q, locale, 24),
      getProductPageCards(locale, false),
      searchEditorialSite(q, locale),
      getCollectionsSearchIndex(locale),
    ]);

  const productPages = productPagesSettled.status === "fulfilled" ? productPagesSettled.value : [];
  const productHits =
    storefrontSettled.status === "fulfilled"
      ? catalogProductsToHits(enrichCatalogProducts(storefrontSettled.value, productPages), locale)
      : [];

  const editorialPayload =
    editorialSettled.status === "fulfilled"
      ? editorialSettled.value
      : { hits: [] as SearchHit[], error: "editorial unavailable" };
  const editorialHits = editorialPayload.hits ?? [];

  const collectionHits =
    collectionsSettled.status === "fulfilled" && !collectionsSettled.value.error
      ? filterSearchHits(collectionsSettled.value.hits, q)
      : [];

  const hits = [...productHits, ...editorialHits, ...collectionHits];
  const storefrontFailed = storefrontSettled.status === "rejected";
  const editorialFailed =
    editorialSettled.status === "rejected" || Boolean(editorialPayload.error);
  const catalogFailed =
    collectionsSettled.status === "rejected" || Boolean(collectionsSettled.value.error);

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
  return [DATOCMS_CACHE_TAGS.search];
}
