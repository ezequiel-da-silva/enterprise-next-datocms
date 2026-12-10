import { APP_LOCALES, DEFAULT_APP_LOCALE, type AppLocale } from "@/constants/i18n";
import { datocmsFetch } from "@/infra/datocms/client";
import { isSearchPageAliasSlug } from "@/infra/datocms/get-search-page";
import {
  LIST_COLLECTION_HANDLES,
  LIST_LEGAL_PAGE_SLUGS,
  LIST_PRODUCT_HANDLES,
  SITEMAP_SOURCES,
} from "@/infra/datocms/queries";
import { cmsPageCanonicalPath } from "@/lib/datocms/cms-page-path";
import { getSiteBaseUrl } from "@/lib/seo/site-config";
import { cache } from "react";
import type { MetadataRoute } from "next";

const LOCALE_HREFLANG: Record<AppLocale, string> = {
  en: "en",
  pt: "pt-BR",
  es: "es",
};

const SITEMAP_TAG = "datocms:sitemap";

/** Demo / fixture CMS slugs that must never appear in the public sitemap. */
const SITEMAP_BLOCKED_SLUGS = new Set(["page-two"]);

type DatoLocaleKey = "en" | "pt_BR" | "es";

type SeoNoIndexRow = {
  seoSettingsSocial?: { noIndex?: boolean | null } | null;
};

type SlugRow = SeoNoIndexRow & { slug: string | null; _updatedAt: string };
type PostRow = SeoNoIndexRow & { postSlug: string | null; _updatedAt: string };
type AuthorRow = SeoNoIndexRow & { authorSlug: string | null; _updatedAt: string };
type CategoryRow = SeoNoIndexRow & { categorySlug: string | null; _updatedAt: string };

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

function shouldOmitCmsSlug(slug: string): boolean {
  const key = slug.trim().toLowerCase();
  if (!key || key === "home") return true;
  if (SITEMAP_BLOCKED_SLUGS.has(key)) return true;
  if (isSearchPageAliasSlug(key)) return true;
  return false;
}

function sitemapLanguages(
  pathForLocale: (locale: AppLocale) => string,
): NonNullable<MetadataRoute.Sitemap[number]["alternates"]> {
  const base = getSiteBaseUrl();
  const languages: Record<string, string> = {};
  for (const locale of APP_LOCALES) {
    const path = pathForLocale(locale);
    const normalized = path.startsWith("/") ? path : `/${path}`;
    languages[LOCALE_HREFLANG[locale]] = new URL(normalized, base).toString();
  }
  const defaultPath = pathForLocale(DEFAULT_APP_LOCALE);
  const normalizedDefault = defaultPath.startsWith("/") ? defaultPath : `/${defaultPath}`;
  languages["x-default"] = new URL(normalizedDefault, base).toString();
  return { languages };
}

function withAlternates(
  entry: Omit<MetadataRoute.Sitemap[number], "alternates">,
  pathForLocale: (locale: AppLocale) => string,
): MetadataRoute.Sitemap[number] {
  return {
    ...entry,
    alternates: sitemapLanguages(pathForLocale),
  };
}

function localeHomes(base: URL, now = new Date()): MetadataRoute.Sitemap {
  return APP_LOCALES.map((locale) =>
    withAlternates(
      {
        url: new URL(`/${locale}`, base).toString(),
        lastModified: now,
        changeFrequency: "daily" as const,
        priority: 1,
      },
      (l) => `/${l}`,
    ),
  );
}

function mergePagesBySlug(rows: SlugRow[][]): Map<string, Date> {
  const map = new Map<string, Date>();
  for (const list of rows) {
    for (const row of list) {
      if (!isIndexable(row)) continue;
      const slug = row.slug?.trim();
      if (!slug) continue;
      const t = updatedAt(row._updatedAt);
      const prev = map.get(slug);
      map.set(slug, prev ? maxDate(prev, t) : t);
    }
  }
  return map;
}

function appLocaleFromDatoKey(key: DatoLocaleKey): AppLocale {
  if (key === "pt_BR") return "pt";
  return key;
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
  const pagesMerged = mergePagesBySlug([d.pagesEn, d.pagesPtBR, d.pagesEs]);
  const entries: MetadataRoute.Sitemap = [];

  /* Homes canónicas: só /{locale}, nunca `/` (redirect). */

  const pageBuckets: [DatoLocaleKey, SlugRow[]][] = [
    ["en", d.pagesEn],
    ["pt_BR", d.pagesPtBR],
    ["es", d.pagesEs],
  ];
  for (const [datoKey, rows] of pageBuckets) {
    const appLocale = appLocaleFromDatoKey(datoKey);
    for (const row of rows) {
      if (!isIndexable(row)) continue;
      const slug = row.slug?.trim();
      if (!slug || shouldOmitCmsSlug(slug)) continue;
      entries.push(
        withAlternates(
          {
            url: new URL(cmsPageCanonicalPath(slug, appLocale), base).toString(),
            lastModified: updatedAt(row._updatedAt),
            changeFrequency: "monthly",
            priority: 0.5,
          },
          (l) => cmsPageCanonicalPath(slug, l),
        ),
      );
    }
  }

  for (const locale of APP_LOCALES) {
    entries.push(
      withAlternates(
        {
          url: new URL(`/${locale}`, base).toString(),
          lastModified: pagesMerged.get("home") ?? new Date(),
          changeFrequency: "daily",
          priority: 1,
        },
        (l) => `/${l}`,
      ),
    );
  }

  const postBuckets: [DatoLocaleKey, PostRow[]][] = [
    ["en", d.postsEn],
    ["pt_BR", d.postsPtBR],
    ["es", d.postsEs],
  ];
  for (const [datoKey, rows] of postBuckets) {
    const appLocale = appLocaleFromDatoKey(datoKey);
    for (const row of rows) {
      if (!isIndexable(row)) continue;
      const slug = row.postSlug?.trim();
      if (!slug) continue;
      entries.push(
        withAlternates(
          {
            url: new URL(`/${appLocale}/blog/${slug}`, base).toString(),
            lastModified: updatedAt(row._updatedAt),
            changeFrequency: "weekly",
            priority: 0.8,
          },
          (l) => `/${l}/blog/${slug}`,
        ),
      );
    }
  }

  const categoryBuckets: [DatoLocaleKey, CategoryRow[]][] = [
    ["en", d.categoriesEn],
    ["pt_BR", d.categoriesPtBR],
    ["es", d.categoriesEs],
  ];
  for (const [datoKey, rows] of categoryBuckets) {
    const appLocale = appLocaleFromDatoKey(datoKey);
    for (const row of rows) {
      if (!isIndexable(row)) continue;
      const slug = row.categorySlug?.trim();
      if (!slug) continue;
      entries.push(
        withAlternates(
          {
            url: new URL(`/${appLocale}/blog/category/${slug}`, base).toString(),
            lastModified: updatedAt(row._updatedAt),
            changeFrequency: "weekly",
            priority: 0.6,
          },
          (l) => `/${l}/blog/category/${slug}`,
        ),
      );
    }
  }

  const authorBuckets: [DatoLocaleKey, AuthorRow[]][] = [
    ["en", d.authorsEn],
    ["pt_BR", d.authorsPtBR],
    ["es", d.authorsEs],
  ];
  const authorSeen = new Set<string>();
  for (const [datoKey, rows] of authorBuckets) {
    const appLocale = appLocaleFromDatoKey(datoKey);
    for (const row of rows) {
      if (!isIndexable(row)) continue;
      const slug = row.authorSlug?.trim();
      if (!slug) continue;
      const key = `${appLocale}:${slug}`;
      if (authorSeen.has(key)) continue;
      authorSeen.add(key);
      entries.push(
        withAlternates(
          {
            url: new URL(`/${appLocale}/blog/author/${slug}`, base).toString(),
            lastModified: updatedAt(row._updatedAt),
            changeFrequency: "monthly",
            priority: 0.5,
          },
          (l) => `/${l}/blog/author/${slug}`,
        ),
      );
    }
  }

  const legalResult = await datocmsFetch<{
    allLegalPages: SlugRow[];
  }>({
    query: LIST_LEGAL_PAGE_SLUGS,
    tags: [SITEMAP_TAG],
    revalidate: 3600,
  });
  if (!("errors" in legalResult)) {
    for (const locale of APP_LOCALES) {
      for (const row of legalResult.data.allLegalPages) {
        if (!isIndexable(row)) continue;
        const slug = row.slug?.trim();
        if (!slug || shouldOmitCmsSlug(slug)) continue;
        entries.push(
          withAlternates(
            {
              url: new URL(cmsPageCanonicalPath(slug, locale), base).toString(),
              lastModified: updatedAt(row._updatedAt),
              changeFrequency: "monthly",
              priority: 0.4,
            },
            (l) => cmsPageCanonicalPath(slug, l),
          ),
        );
      }
    }
  }

  const productResult = await datocmsFetch<{
    allProductPages: { shopifyHandle: string | null; _updatedAt: string }[];
  }>({
    query: LIST_PRODUCT_HANDLES,
    tags: [SITEMAP_TAG],
    revalidate: 3600,
  });
  if (!("errors" in productResult)) {
    for (const locale of APP_LOCALES) {
      for (const row of productResult.data.allProductPages) {
        const handle = row.shopifyHandle?.trim();
        if (!handle) continue;
        entries.push(
          withAlternates(
            {
              url: new URL(`/${locale}/products/${handle}`, base).toString(),
              lastModified: updatedAt(row._updatedAt),
              changeFrequency: "weekly",
              priority: 0.6,
            },
            (l) => `/${l}/products/${handle}`,
          ),
        );
      }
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
    for (const locale of APP_LOCALES) {
      for (const row of collectionResult.data.allCollectionPages) {
        const handle = row.shopifyHandle?.trim();
        if (!handle) continue;
        entries.push(
          withAlternates(
            {
              url: new URL(`/${locale}/collections/${handle}`, base).toString(),
              lastModified: updatedAt(row._updatedAt),
              changeFrequency: "weekly",
              priority: 0.55,
            },
            (l) => `/${l}/collections/${handle}`,
          ),
        );
      }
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
