import { addToCart } from "@/app/actions/cart";
import { CmsPageArticle } from "@/components/patterns/cms-page-article";
import { submitContact } from "@/app/actions/contact";
import { submitUserReview } from "@/app/actions/submit-user-review";
import {
  APP_LOCALES,
  DEFAULT_APP_LOCALE,
  isAppLocale,
  toDatoSiteLocale,
  type AppLocale,
} from "@/constants/i18n";
import { INCLUDE_DRAFTS_PUBLIC } from "@/lib/datocms/include-drafts";
import { contentNeedsLatestPostsCatalog, loadLatestPostsCatalog } from "@/infra/datocms/get-blog";
import {
  contentNeedsCatalogFilters,
  contentNeedsProductsCatalog,
  loadProductsListingCatalog,
} from "@/infra/datocms/get-product-pages";
import {
  contactPagePath,
  getContactPage,
  isContactPageAliasSlug,
} from "@/infra/datocms/get-contact-page";
import {
  contentNeedsSearchResults,
  getSearchPage,
  isSearchPageAliasSlug,
  searchPagePath,
} from "@/infra/datocms/get-search-page";
import { searchSite } from "@/infra/datocms/search";
import { getNavigation, pickNavigationData } from "@/infra/datocms/get-navigation";
import { readSearchQuery, searchResultsPath } from "@/lib/datocms/search-query";
import { getLegalPageBySlug, getLegalPageBySlugResult, legalPagePath } from "@/infra/datocms/get-legal-page";
import { LegalPageArticle } from "@/components/patterns/legal-page-article";
import { getPageBySlug } from "@/infra/datocms/get-page";
import {
  getCartCopy,
  getCatalogFiltersCopy,
  getProductsSectionCmsCopy,
  getVideoUiCopy,
} from "@/infra/datocms/get-ui-strings";
import {
  catalogListingShouldNoIndex,
  parseCatalogSearchParams,
} from "@/lib/catalog/catalog-filters";
import {
  buildDatoPageMetadata,
  cmsContentOgImage,
  withCatalogListingNoIndex,
  withSearchQueryNoIndex,
} from "@/lib/seo/build-dato-page-metadata";
import { unavailableFallbackTitle } from "@/lib/i18n/unavailable-fallback-title";
import { buildUnavailableMetadata } from "@/lib/seo/build-unavailable-metadata";
import { cmsPageCanonicalPath } from "@/lib/datocms/cms-page-path";
import { getStaticParamsPages } from "@/infra/datocms/static-params";
import { buildHreflangPathsFromSlugLocales, buildLocaleAlternatePaths } from "@/lib/seo/hreflang";
import { resolveSiteOgImage } from "@/lib/seo/resolve-site-og-image";
import { resolveCatalogQuickAdd } from "@/lib/shopify/catalog-quick-add";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// No `loading.tsx` in this segment: it streams a 200 shell before `notFound()`,
// so a missing page or an unknown locale stops returning a real 404.
export async function generateStaticParams() {
  const pages = await getStaticParamsPages();
  const localeRoots = APP_LOCALES.map((locale) => ({ slug: locale }));
  return [...localeRoots, ...pages];
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const cmsLocale: AppLocale = isAppLocale(slug) ? slug : DEFAULT_APP_LOCALE;
  const pageSlug = isAppLocale(slug) ? "home" : slug;

  const [result, siteOg] = await Promise.all([
    getPageBySlug(pageSlug, isEnabled, cmsLocale),
    resolveSiteOgImage(cmsLocale, isEnabled),
  ]);

  if ("errors" in result || !result.data.page) {
    const legalResult = await getLegalPageBySlugResult(pageSlug, isEnabled, cmsLocale);
    if (legalResult) {
      const path = legalPagePath(legalResult.page.slug, cmsLocale);
      return buildDatoPageMetadata({
        path,
        seoMetaTags: legalResult.page._seoMetaTags,
        faviconMetaTags: legalResult.faviconMetaTags,
        seoSettingsSocial: legalResult.page.seoSettingsSocial,
        fallbackTitle: legalResult.page.title,
        fallbackOgImage: siteOg,
        hreflangPaths: buildLocaleAlternatePaths((locale) => legalPagePath(legalResult.page.slug, locale)),
      });
    }
    return buildUnavailableMetadata(unavailableFallbackTitle("page", cmsLocale));
  }

  const { page, _site } = result.data;
  if (page.slug !== pageSlug) {
    const legalResult = await getLegalPageBySlugResult(pageSlug, isEnabled, cmsLocale);
    if (legalResult) {
      const path = legalPagePath(legalResult.page.slug, cmsLocale);
      return buildDatoPageMetadata({
        path,
        seoMetaTags: legalResult.page._seoMetaTags,
        faviconMetaTags: legalResult.faviconMetaTags,
        seoSettingsSocial: legalResult.page.seoSettingsSocial,
        fallbackTitle: legalResult.page.title,
        fallbackOgImage: siteOg,
        hreflangPaths: buildLocaleAlternatePaths((locale) => legalPagePath(legalResult.page.slug, locale)),
      });
    }
    return buildUnavailableMetadata(unavailableFallbackTitle("page", cmsLocale));
  }

  const path = cmsPageCanonicalPath(pageSlug, cmsLocale);
  const meta = buildDatoPageMetadata({
    path,
    seoMetaTags: page._seoMetaTags,
    faviconMetaTags: _site.faviconMetaTags,
    seoSettingsSocial: page.seoSettingsSocial,
    fallbackTitle: page.title,
    fallbackOgImage: cmsContentOgImage({ hero: page.heroPage }) ?? siteOg,
    hreflangPaths: buildHreflangPathsFromSlugLocales(page.slugLocales, (l, s) =>
      cmsPageCanonicalPath(s, l),
    ),
  });
  /* Avoid awaiting searchParams on locale homes — keeps `/en` / `/pt` ISR-able. */
  if (isAppLocale(slug) && pageSlug === "home") return meta;

  const needsCatalogFilters = contentNeedsCatalogFilters(page.contentPage);
  const configuredSearchPage = await getSearchPage(cmsLocale, isEnabled);
  const isConfiguredSearch = configuredSearchPage?.id === page.id;
  if (!needsCatalogFilters && !isConfiguredSearch) return meta;

  const queryParams = await searchParams;
  if (needsCatalogFilters) {
    const filters = parseCatalogSearchParams(queryParams);
    if (catalogListingShouldNoIndex(filters)) {
      return withCatalogListingNoIndex(meta);
    }
  }
  if (!isConfiguredSearch) return meta;
  const query = readSearchQuery(queryParams.q);
  if (!query) return meta;
  return withSearchQueryNoIndex(meta, path, query);
}

export default async function DynamicPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const cmsLocale: AppLocale = isAppLocale(slug) ? slug : DEFAULT_APP_LOCALE;
  const pageSlug = isAppLocale(slug) ? "home" : slug;

  const result = await getPageBySlug(pageSlug, isEnabled, cmsLocale);

  if ("errors" in result || !result.data.page) {
    if (isContactPageAliasSlug(pageSlug)) {
      const configuredContactPage = await getContactPage(cmsLocale, isEnabled);
      const configuredPath = contactPagePath(cmsLocale, configuredContactPage);
      if (configuredContactPage && configuredPath !== cmsPageCanonicalPath(pageSlug, cmsLocale)) {
        permanentRedirect(configuredPath);
      }
    }
    if (isSearchPageAliasSlug(pageSlug)) {
      const configuredSearchPage = await getSearchPage(cmsLocale, isEnabled);
      const configuredPath = searchPagePath(cmsLocale, configuredSearchPage);
      if (configuredSearchPage && configuredPath !== cmsPageCanonicalPath(pageSlug, cmsLocale)) {
        const query = readSearchQuery((await searchParams).q);
        permanentRedirect(searchResultsPath(configuredPath, query));
      }
    }
    const legal = await getLegalPageBySlug(pageSlug, isEnabled, cmsLocale);
    if (legal) {
      return (
        <LegalPageArticle
          page={legal}
          locale={cmsLocale}
          canonicalPath={legalPagePath(legal.slug, cmsLocale)}
          contentLinkGroup={isEnabled}
        />
      );
    }
    notFound();
  }

  const page = result.data.page;
  if (!page || page.slug !== pageSlug) {
    notFound();
  }

  const configuredContactPage = await getContactPage(cmsLocale, isEnabled);
  const configuredSearchPage = await getSearchPage(cmsLocale, isEnabled);
  if (configuredSearchPage?.id === page.id) {
    const canonical = cmsPageCanonicalPath(page.slug, cmsLocale);
    const requested = cmsPageCanonicalPath(pageSlug, cmsLocale);
    if (canonical !== requested) {
      permanentRedirect(searchResultsPath(canonical, readSearchQuery((await searchParams).q)));
    }
  }

  const latestPostsCatalog = contentNeedsLatestPostsCatalog(page.contentPage)
    ? loadLatestPostsCatalog(toDatoSiteLocale(cmsLocale), isEnabled)
    : undefined;
  const needsProducts = contentNeedsProductsCatalog(page.contentPage);
  const needsCatalogFilters = contentNeedsCatalogFilters(page.contentPage);
  const productsCatalog = needsProducts
    ? loadProductsListingCatalog(page.contentPage, cmsLocale, isEnabled)
    : undefined;
  const needsSearch = contentNeedsSearchResults(page.contentPage);
  /*
   * Await searchParams only for search / filterable Shopify PLPs (`!hasLimit`).
   * Home featured listings use hasLimit — keep ISR (`s-maxage`) without awaiting.
   */
  const queryParams =
    needsSearch || needsCatalogFilters || configuredSearchPage?.id === page.id
      ? await searchParams
      : {};
  const [productsCmsCopy, videoCopy, catalogFiltersCopy, cartCopy] = await Promise.all([
    getProductsSectionCmsCopy(cmsLocale),
    getVideoUiCopy(cmsLocale),
    needsCatalogFilters ? getCatalogFiltersCopy(cmsLocale) : Promise.resolve(undefined),
    getCartCopy(cmsLocale),
  ]);

  const query = needsSearch ? readSearchQuery(queryParams.q) : "";
  const searchResults = query ? searchSite(query, cmsLocale) : undefined;
  const hideSearchForm = needsSearch
    ? pickNavigationData(await getNavigation(cmsLocale, isEnabled))?.showHeaderSearch === true
    : false;
  const canonicalPath = cmsPageCanonicalPath(pageSlug, cmsLocale);
  const catalogQuickAdd = resolveCatalogQuickAdd(cmsLocale, addToCart, cartCopy);

  return (
    <CmsPageArticle
      page={page}
      locale={cmsLocale}
      canonicalPath={canonicalPath}
      contentLinkGroup={isEnabled}
      submitUserReview={submitUserReview}
      submitContact={submitContact}
      latestPostsCatalog={latestPostsCatalog}
      productsCatalog={productsCatalog}
      productsCmsCopy={productsCmsCopy}
      videoCopy={videoCopy}
      jsonLdPageType={configuredContactPage?.id === page.id ? "ContactPage" : "WebPage"}
      searchQuery={query || undefined}
      searchResults={searchResults}
      hideSearchForm={hideSearchForm}
      catalogFilters={needsCatalogFilters ? parseCatalogSearchParams(queryParams) : undefined}
      catalogFiltersCopy={catalogFiltersCopy}
      catalogFiltersPath={needsCatalogFilters ? canonicalPath : undefined}
      catalogQuickAdd={catalogQuickAdd}
    />
  );
}
