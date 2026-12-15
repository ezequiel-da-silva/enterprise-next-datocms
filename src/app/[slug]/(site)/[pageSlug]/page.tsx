import { addToCart } from "@/app/actions/cart";
import { CmsPageArticle } from "@/components/patterns/cms-page-article";
import { submitContact } from "@/app/actions/contact";
import { submitUserReview } from "@/app/actions/submit-user-review";
import { DEFAULT_APP_LOCALE, isAppLocale, toDatoSiteLocale, type AppLocale } from "@/constants/i18n";
import { contentNeedsLatestPostsCatalog, loadLatestPostsCatalog } from "@/infra/datocms/get-blog";
import {
  contentNeedsCatalogFilters,
  contentNeedsProductsCatalog,
  loadProductsListingCatalog,
} from "@/infra/datocms/get-product-pages";
import { blogIndexPath, getBlogIndexPage } from "@/infra/datocms/get-blog-index-page";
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
import { getMarketPolicy } from "@/infra/datocms/get-market-policy";
import { getPageBySlug } from "@/infra/datocms/get-page";
import {
  buildMarketPolicyTableRows,
  isShippingReturnsPageSlug,
  MARKET_POLICY_TABLE_COUNTRIES,
} from "@/lib/seo/market-policy-table";
import { shopifyCountryFromLocale } from "@/lib/shopify/locale-map";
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
import { buildNotFoundMetadata } from "@/lib/seo/build-not-found-metadata";
import { cmsPageCanonicalPath } from "@/lib/datocms/cms-page-path";
import { buildHreflangPathsFromSlugLocales, buildLocaleAlternatePaths } from "@/lib/seo/hreflang";
import { resolveSiteOgImage } from "@/lib/seo/resolve-site-og-image";
import { getStaticParamsLocaleCmsPages } from "@/infra/datocms/static-params";
import { resolveCatalogQuickAdd } from "@/lib/shopify/catalog-quick-add";
import { INCLUDE_DRAFTS_PUBLIC } from "@/lib/datocms/include-drafts";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

type PageProps = {
  params: Promise<{ slug: string; pageSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// No `loading.tsx` in this segment: it streams a 200 shell before `notFound()`,
// so a missing CMS page stops returning a real 404.
export async function generateStaticParams() {
  return getStaticParamsLocaleCmsPages();
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug, pageSlug } = await params;
  if (!isAppLocale(slug)) {
    return buildNotFoundMetadata(DEFAULT_APP_LOCALE);
  }
  const locale = slug as AppLocale;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const [result, siteOg] = await Promise.all([
    getPageBySlug(pageSlug, isEnabled, locale),
    resolveSiteOgImage(locale, isEnabled),
  ]);

  if ("errors" in result || !result.data.page) {
    const legalResult = await getLegalPageBySlugResult(pageSlug, isEnabled, locale);
    if (legalResult) {
      const path = legalPagePath(legalResult.page.slug, locale);
      return buildDatoPageMetadata({
        path,
        seoMetaTags: legalResult.page._seoMetaTags,
        faviconMetaTags: legalResult.faviconMetaTags,
        seoSettingsSocial: legalResult.page.seoSettingsSocial,
        fallbackTitle: legalResult.page.title,
        fallbackOgImage: siteOg,
        hreflangPaths: buildLocaleAlternatePaths((appLocale) => legalPagePath(legalResult.page.slug, appLocale)),
      });
    }
    return buildNotFoundMetadata(locale);
  }

  const { page, _site } = result.data;
  if (page.slug !== pageSlug) {
    const legalResult = await getLegalPageBySlugResult(pageSlug, isEnabled, locale);
    if (legalResult) {
      const path = legalPagePath(legalResult.page.slug, locale);
      return buildDatoPageMetadata({
        path,
        seoMetaTags: legalResult.page._seoMetaTags,
        faviconMetaTags: legalResult.faviconMetaTags,
        seoSettingsSocial: legalResult.page.seoSettingsSocial,
        fallbackTitle: legalResult.page.title,
        fallbackOgImage: siteOg,
        hreflangPaths: buildLocaleAlternatePaths((appLocale) => legalPagePath(legalResult.page.slug, appLocale)),
      });
    }
    return buildNotFoundMetadata(locale);
  }

  const path = cmsPageCanonicalPath(pageSlug, locale);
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
  const needsCatalogFilters = contentNeedsCatalogFilters(page.contentPage);
  const configuredSearchPage = await getSearchPage(locale, isEnabled);
  const isConfiguredSearch = configuredSearchPage?.id === page.id;
  /* Await searchParams only when filters or search `?q=` can affect robots. */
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

export default async function LocalePrefixedCmsPage({ params, searchParams }: PageProps) {
  const { slug, pageSlug } = await params;
  if (!isAppLocale(slug)) {
    notFound();
  }
  const locale = slug as AppLocale;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const result = await getPageBySlug(pageSlug, isEnabled, locale);

  if ("errors" in result || !result.data.page) {
    if (pageSlug.toLowerCase() === "blog") {
      const configuredBlogPage = await getBlogIndexPage(locale, isEnabled);
      const configuredPath = blogIndexPath(locale, configuredBlogPage);
      if (configuredBlogPage && configuredPath !== `/${locale}/blog`) {
        permanentRedirect(configuredPath);
      }
    }
    if (isContactPageAliasSlug(pageSlug)) {
      const configuredContactPage = await getContactPage(locale, isEnabled);
      const configuredPath = contactPagePath(locale, configuredContactPage);
      if (configuredContactPage && configuredPath !== cmsPageCanonicalPath(pageSlug, locale)) {
        permanentRedirect(configuredPath);
      }
    }
    if (isSearchPageAliasSlug(pageSlug)) {
      const configuredSearchPage = await getSearchPage(locale, isEnabled);
      const configuredPath = searchPagePath(locale, configuredSearchPage);
      if (configuredSearchPage && configuredPath !== cmsPageCanonicalPath(pageSlug, locale)) {
        const query = readSearchQuery((await searchParams).q);
        permanentRedirect(searchResultsPath(configuredPath, query));
      }
    }
    const legal = await getLegalPageBySlug(pageSlug, isEnabled, locale);
    if (legal) {
      return (
        <LegalPageArticle
          page={legal}
          locale={locale}
          canonicalPath={legalPagePath(legal.slug, locale)}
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

  const configuredSearchPage = await getSearchPage(locale, isEnabled);
  if (configuredSearchPage?.id === page.id) {
    const canonical = cmsPageCanonicalPath(page.slug, locale);
    const requested = cmsPageCanonicalPath(pageSlug, locale);
    if (canonical !== requested) {
      permanentRedirect(searchResultsPath(canonical, readSearchQuery((await searchParams).q)));
    }
  }

  const latestPostsCatalog = contentNeedsLatestPostsCatalog(page.contentPage)
    ? loadLatestPostsCatalog(toDatoSiteLocale(locale), isEnabled)
    : undefined;
  const needsProducts = contentNeedsProductsCatalog(page.contentPage);
  const needsCatalogFilters = contentNeedsCatalogFilters(page.contentPage);
  const productsCatalog = needsProducts
    ? loadProductsListingCatalog(page.contentPage, locale, isEnabled)
    : undefined;
  const needsSearch = contentNeedsSearchResults(page.contentPage);
  /*
   * Await searchParams only for search / filterable Shopify PLPs (`!hasLimit`).
   * Featured listings (hasLimit) and blog CMS pages stay ISR. Shop/loja without
   * hasLimit remains dynamic (`ƒ`) for filter querystrings.
   */
  const queryParams =
    needsSearch || needsCatalogFilters || configuredSearchPage?.id === page.id
      ? await searchParams
      : {};
  const [productsCmsCopy, videoCopy, catalogFiltersCopy, cartCopy] = await Promise.all([
    getProductsSectionCmsCopy(locale),
    getVideoUiCopy(locale),
    needsCatalogFilters ? getCatalogFiltersCopy(locale) : Promise.resolve(undefined),
    getCartCopy(locale),
  ]);

  const configuredContactPage = await getContactPage(locale, isEnabled);
  const query = needsSearch ? readSearchQuery(queryParams.q) : "";
  const searchResults = query ? searchSite(query, locale) : undefined;
  const hideSearchForm = needsSearch
    ? pickNavigationData(await getNavigation(locale, isEnabled))?.showHeaderSearch === true
    : false;
  const canonicalPath = cmsPageCanonicalPath(pageSlug, locale);
  const catalogQuickAdd = resolveCatalogQuickAdd(locale, addToCart, cartCopy);
  const marketPolicyRows = isShippingReturnsPageSlug(locale, page.slug)
    ? buildMarketPolicyTableRows(
        locale,
        await Promise.all(
          MARKET_POLICY_TABLE_COUNTRIES.map(async (country) => ({
            country,
            policy: await getMarketPolicy(country),
          })),
        ),
      )
    : undefined;

  return (
    <CmsPageArticle
      page={page}
      locale={locale}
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
      marketPolicyRows={marketPolicyRows}
      marketPolicyCurrentCountry={shopifyCountryFromLocale(locale)}
    />
  );
}
