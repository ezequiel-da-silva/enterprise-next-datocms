import { APP_LOCALES, type AppLocale } from "@/constants/i18n";
import { datocmsFetch } from "@/infra/datocms/client";
import { isSearchPageAliasSlug } from "@/infra/datocms/get-search-page";
import {
  LIST_COLLECTION_HANDLES,
  LIST_LEGAL_PAGE_SLUGS,
  LIST_PRODUCT_HANDLES,
  SITEMAP_SOURCES,
} from "@/infra/datocms/queries";
import { cmsPageCanonicalPath } from "@/lib/datocms/cms-page-path";
import {
  buildHreflangAlternates,
  buildHreflangPathsFromSlugLocales,
  type DatoSlugLocaleEntry,
} from "@/lib/seo/hreflang";
import { getSiteBaseUrl } from "@/lib/seo/site-config";
import { isIndexableShopifyStatus } from "@/lib/shopify/is-indexable-shopify-status";
import { cache } from "react";
import type { MetadataRoute } from "next";


const SITEMAP_TAG = "datocms:sitemap";

/** Demo / fixture CMS slugs that must never appear in the public sitemap (all locales). */
const SITEMAP_BLOCKED_SLUGS = new Set(["page-two", "pagina-dois", "pagina-dos"]);

type DatoLocaleKey = "en" | "pt_BR" | "es";

type SeoNoIndexRow = {
  seoSettingsSocial?: { noIndex?: boolean | null } | null;
};

type SlugRow = SeoNoIndexRow & {
  id?: string | null;
  slug: string | null;
  _updatedAt: string;
  _allSlugLocales?: DatoSlugLocaleEntry[] | null;
};

type PostRow = SeoNoIndexRow & {
  id?: string | null;
  postSlug: string | null;
  _updatedAt: string;
  _allPostSlugLocales?: DatoSlugLocaleEntry[] | null;
};

type AuthorRow = SeoNoIndexRow & {
  id?: string | null;
  authorSlug: string | null;
  _updatedAt: string;
  _allAuthorSlugLocales?: DatoSlugLocaleEntry[] | null;
};

type CategoryRow = SeoNoIndexRow & {
  id?: string | null;
  categorySlug: string | null;
  _updatedAt: string;
  _allCategorySlugLocales?: DatoSlugLocaleEntry[] | null;
};

type SitemapSourcesData = {
  pagesEn: SlugRow[];
  pagesPtBR: SlugRow[];
  pagesEs: SlugRow[];
  postsEn: PostRow[];
  postsPtBR: PostRow[];
  postsEs: PostRow[];
  authorsEn: AuthorRow[];
  authorsPtBR: AuthorRow[];
  authorsEs: AuthorRow[];
  categoriesEn: CategoryRow[];
  categoriesPtBR: CategoryRow[];
  categoriesEs: CategoryRow[];
};

function isIndexable(row: SeoNoIndexRow): boolean {
  return row.seoSettingsSocial?.noIndex !== true;
}

function maxDate(a: Date, b: Date): Date {
  return a.getTime() >= b.getTime() ? a : b;
}

/** `_updatedAt` ilegível não pode virar Invalid Date — o renderer do sitemap rebenta com isso. */
function updatedAt(value: string): Date {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function shouldOmitCmsSlug(slug: string): boolean {
  const key = slug.trim().toLowerCase();
  if (!key || key === "home") return true;
  if (SITEMAP_BLOCKED_SLUGS.has(key)) return true;
  if (isSearchPageAliasSlug(key)) return true;
  return false;
}

function sitemapAlternates(
  pathsByLocale: Partial<Record<AppLocale, string>>,
): NonNullable<MetadataRoute.Sitemap[number]["alternates"]> {
  const raw = buildHreflangAlternates(pathsByLocale).languages ?? {};
  const languages: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") languages[key] = value;
  }
  return { languages };
}

function localeHomes(base: URL, now = new Date()): MetadataRoute.Sitemap {
  const paths = Object.fromEntries(APP_LOCALES.map((l) => [l, `/${l}`])) as Record<
    AppLocale,
    string
  >;
  return APP_LOCALES.map((locale) => ({
    url: new URL(`/${locale}`, base).toString(),
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 1,
    alternates: sitemapAlternates(paths),
  }));
}

function entryForLocalizedPaths(
  base: URL,
  pathsByLocale: Partial<Record<AppLocale, string>>,
  meta: {
    lastModified: Date;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  },
): MetadataRoute.Sitemap {
  const alternates = sitemapAlternates(pathsByLocale);
  const out: MetadataRoute.Sitemap = [];
  for (const locale of APP_LOCALES) {
    const path = pathsByLocale[locale];
    if (!path) continue;
    out.push({
      url: new URL(path.startsWith("/") ? path : `/${path}`, base).toString(),
      lastModified: meta.lastModified,
      changeFrequency: meta.changeFrequency,
      priority: meta.priority,
      alternates,
    });
  }
  return out;
}

type LocalizedRecord = {
  id: string;
  updated: Date;
  slugLocales: DatoSlugLocaleEntry[];
};

function mergeById(
  buckets: [DatoLocaleKey, { id?: string | null; _updatedAt: string; slugLocales: DatoSlugLocaleEntry[] | null | undefined }[]][],
): LocalizedRecord[] {
  const map = new Map<string, LocalizedRecord>();
  for (const [, rows] of buckets) {
    for (const row of rows) {
      const id = row.id?.trim();
      if (!id) continue;
      const t = updatedAt(row._updatedAt);
      const prev = map.get(id);
      if (!prev) {
        map.set(id, { id, updated: t, slugLocales: [...(row.slugLocales ?? [])] });
        continue;
      }
      prev.updated = maxDate(prev.updated, t);
      if ((row.slugLocales?.length ?? 0) > prev.slugLocales.length) {
        prev.slugLocales = [...(row.slugLocales ?? [])];
      }
    }
  }
  return [...map.values()];
}

function pathsOmittingBlocked(
  slugLocales: DatoSlugLocaleEntry[],
  pathFor: (locale: AppLocale, slug: string) => string,
): Partial<Record<AppLocale, string>> {
  const paths = buildHreflangPathsFromSlugLocales(slugLocales, pathFor);
  for (const locale of APP_LOCALES) {
    const path = paths[locale];
    if (!path) continue;
    const segment = path.split("/").filter(Boolean).at(-1) ?? "";
    if (shouldOmitCmsSlug(segment)) delete paths[locale];
  }
  return paths;
}

const loadSitemap = cache(async (): Promise<MetadataRoute.Sitemap> => {
  const base = new URL(getSiteBaseUrl());
  try {
    return await collectSitemapEntries(base);
  } catch {
    return localeHomes(base);
  }
});

async function collectSitemapEntries(base: URL): Promise<MetadataRoute.Sitemap> {
  const result = await datocmsFetch<SitemapSourcesData>({
    query: SITEMAP_SOURCES,
    tags: [SITEMAP_TAG],
    revalidate: 3600,
  });

  if ("errors" in result) {
    return localeHomes(base);
  }

  const d = result.data;
  const entries: MetadataRoute.Sitemap = [];

  const pageRecords = mergeById([
    ["en", d.pagesEn.map((r) => ({ ...r, slugLocales: r._allSlugLocales }))],
    ["pt_BR", d.pagesPtBR.map((r) => ({ ...r, slugLocales: r._allSlugLocales }))],
    ["es", d.pagesEs.map((r) => ({ ...r, slugLocales: r._allSlugLocales }))],
  ]).filter((rec) => {
    const anyIndexable = [...d.pagesEn, ...d.pagesPtBR, ...d.pagesEs].some(
      (r) => r.id === rec.id && isIndexable(r),
    );
    return anyIndexable;
  });

  let homeUpdated = new Date();
  for (const rec of pageRecords) {
    const paths = pathsOmittingBlocked(rec.slugLocales, (l, s) => cmsPageCanonicalPath(s, l));
    const homeOnly = APP_LOCALES.every((l) => {
      const p = paths[l];
      return !p || p === `/${l}`;
    });
    if (Object.keys(paths).length === 0 || homeOnly) {
      if (rec.slugLocales.some((e) => e.value?.trim().toLowerCase() === "home")) {
        homeUpdated = maxDate(homeUpdated, rec.updated);
      }
      continue;
    }
    entries.push(
      ...entryForLocalizedPaths(base, paths, {
        lastModified: rec.updated,
        changeFrequency: "monthly",
        priority: 0.5,
      }),
    );
  }

  entries.push(...localeHomes(base, homeUpdated));

  const postRecords = mergeById([
    ["en", d.postsEn.map((r) => ({ ...r, slugLocales: r._allPostSlugLocales }))],
    ["pt_BR", d.postsPtBR.map((r) => ({ ...r, slugLocales: r._allPostSlugLocales }))],
    ["es", d.postsEs.map((r) => ({ ...r, slugLocales: r._allPostSlugLocales }))],
  ]).filter((rec) =>
    [...d.postsEn, ...d.postsPtBR, ...d.postsEs].some((r) => r.id === rec.id && isIndexable(r)),
  );

  for (const rec of postRecords) {
    const paths = buildHreflangPathsFromSlugLocales(
      rec.slugLocales,
      (l, s) => `/${l}/blog/${s}`,
    );
    entries.push(
      ...entryForLocalizedPaths(base, paths, {
        lastModified: rec.updated,
        changeFrequency: "weekly",
        priority: 0.8,
      }),
    );
  }

  const categoryRecords = mergeById([
    ["en", d.categoriesEn.map((r) => ({ ...r, slugLocales: r._allCategorySlugLocales }))],
    ["pt_BR", d.categoriesPtBR.map((r) => ({ ...r, slugLocales: r._allCategorySlugLocales }))],
    ["es", d.categoriesEs.map((r) => ({ ...r, slugLocales: r._allCategorySlugLocales }))],
  ]).filter((rec) =>
    [...d.categoriesEn, ...d.categoriesPtBR, ...d.categoriesEs].some(
      (r) => r.id === rec.id && isIndexable(r),
    ),
  );

  for (const rec of categoryRecords) {
    const paths = buildHreflangPathsFromSlugLocales(
      rec.slugLocales,
      (l, s) => `/${l}/blog/category/${s}`,
    );
    entries.push(
      ...entryForLocalizedPaths(base, paths, {
        lastModified: rec.updated,
        changeFrequency: "weekly",
        priority: 0.6,
      }),
    );
  }

  const authorRecords = mergeById([
    ["en", d.authorsEn.map((r) => ({ ...r, slugLocales: r._allAuthorSlugLocales }))],
    ["pt_BR", d.authorsPtBR.map((r) => ({ ...r, slugLocales: r._allAuthorSlugLocales }))],
    ["es", d.authorsEs.map((r) => ({ ...r, slugLocales: r._allAuthorSlugLocales }))],
  ]).filter((rec) =>
    [...d.authorsEn, ...d.authorsPtBR, ...d.authorsEs].some((r) => r.id === rec.id && isIndexable(r)),
  );

  for (const rec of authorRecords) {
    const paths = buildHreflangPathsFromSlugLocales(
      rec.slugLocales,
      (l, s) => `/${l}/blog/author/${s}`,
    );
    entries.push(
      ...entryForLocalizedPaths(base, paths, {
        lastModified: rec.updated,
        changeFrequency: "monthly",
        priority: 0.5,
      }),
    );
  }

  const legalResult = await datocmsFetch<{
    allLegalPages: SlugRow[];
  }>({
    query: LIST_LEGAL_PAGE_SLUGS,
    tags: [SITEMAP_TAG],
    revalidate: 3600,
  });
  if (!("errors" in legalResult)) {
    for (const row of legalResult.data.allLegalPages) {
      if (!isIndexable(row)) continue;
      const slug = row.slug?.trim();
      if (!slug || shouldOmitCmsSlug(slug)) continue;
      const paths = Object.fromEntries(
        APP_LOCALES.map((l) => [l, cmsPageCanonicalPath(slug, l)]),
      ) as Record<AppLocale, string>;
      entries.push(
        ...entryForLocalizedPaths(base, paths, {
          lastModified: updatedAt(row._updatedAt),
          changeFrequency: "monthly",
          priority: 0.4,
        }),
      );
    }
  }

  const productResult = await datocmsFetch<{
    allProductPages: {
      shopifyHandle: string | null;
      shopifyStatus?: string | null;
      _updatedAt: string;
    }[];
  }>({
    query: LIST_PRODUCT_HANDLES,
    tags: [SITEMAP_TAG],
    revalidate: 3600,
  });
  if (!("errors" in productResult)) {
    const seen = new Set<string>();
    for (const row of productResult.data.allProductPages) {
      const handle = row.shopifyHandle?.trim();
      if (!handle || seen.has(handle)) continue;
      if (!isIndexableShopifyStatus(row.shopifyStatus)) continue;
      seen.add(handle);
      const paths = Object.fromEntries(
        APP_LOCALES.map((l) => [l, `/${l}/products/${handle}`]),
      ) as Record<AppLocale, string>;
      entries.push(
        ...entryForLocalizedPaths(base, paths, {
          lastModified: updatedAt(row._updatedAt),
          changeFrequency: "weekly",
          priority: 0.6,
        }),
      );
    }
  }

  const collectionResult = await datocmsFetch<{
    allCollectionPages: { shopifyHandle: string | null; _updatedAt: string }[];
  }>({
    query: LIST_COLLECTION_HANDLES,
    tags: [SITEMAP_TAG],
    revalidate: 3600,
  });
  if (!("errors" in collectionResult)) {
    const seen = new Set<string>();
    for (const row of collectionResult.data.allCollectionPages) {
      const handle = row.shopifyHandle?.trim();
      if (!handle || seen.has(handle)) continue;
      seen.add(handle);
      const paths = Object.fromEntries(
        APP_LOCALES.map((l) => [l, `/${l}/collections/${handle}`]),
      ) as Record<AppLocale, string>;
      entries.push(
        ...entryForLocalizedPaths(base, paths, {
          lastModified: updatedAt(row._updatedAt),
          changeFrequency: "weekly",
          priority: 0.55,
        }),
      );
    }
  }

  return entries;
}

export function getSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  return loadSitemap();
}

/** Tags para `revalidateTag` após publicações no Dato (opcional). */
export function sitemapRevalidateTags(): string[] {
  return [SITEMAP_TAG];
}
