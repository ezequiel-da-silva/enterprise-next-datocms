import { addToCart } from "@/app/actions/cart";
import { CollectionPageArticle } from "@/components/patterns/collection-page-article";
import type { AppLocale } from "@/constants/i18n";
import { DEFAULT_APP_LOCALE, isAppLocale } from "@/constants/i18n";
import { unavailableFallbackTitle } from "@/lib/i18n/unavailable-fallback-title";
import { getCollectionPageByHandle } from "@/infra/datocms/get-collection-page";
import {
  collectionsIndexLabel,
  collectionsIndexPath,
  getCollectionsIndexPage,
} from "@/infra/datocms/get-collections-index-page";
import { getProductPageCards } from "@/infra/datocms/get-product-pages";
import {
  getCartCopy,
  getCatalogFiltersCopy,
  getCollectionCopy,
} from "@/infra/datocms/get-ui-strings";
import { getStaticParamsCollectionPages } from "@/infra/datocms/static-params";
import { getStorefrontCollectionByHandle } from "@/infra/shopify/storefront";
import { getSiteSeo, pickSiteSeo } from "@/infra/datocms/get-site-seo";
import { resolveSiteOgImage } from "@/lib/seo/resolve-site-og-image";
import {
  catalogListingShouldNoIndex,
  filterAndSortCatalogProducts,
  parseCatalogSearchParams,
} from "@/lib/catalog/catalog-filters";
import { collectionPagePath } from "@/lib/datocms/collection-page-path";
import { enrichCatalogProducts } from "@/lib/datocms/resolve-products-section";
import {
  buildDatoPageMetadata,
  withCatalogListingNoIndex,
} from "@/lib/seo/build-dato-page-metadata";
import { buildUnavailableMetadata } from "@/lib/seo/build-unavailable-metadata";
import { buildLocaleAlternatePaths } from "@/lib/seo/hreflang";
import { buildSiteIdentity } from "@/lib/seo/site-identity";
import { resolveCatalogQuickAdd } from "@/lib/shopify/catalog-quick-add";
import { INCLUDE_DRAFTS_PUBLIC } from "@/lib/datocms/include-drafts";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type CollectionPlpProps = {
  params: Promise<{ slug: string; handle: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateStaticParams() {
  return getStaticParamsCollectionPages();
}

export async function generateMetadata({ params, searchParams }: CollectionPlpProps): Promise<Metadata> {
  const { slug, handle } = await params;
  if (!isAppLocale(slug) || !handle.trim()) {
    return buildUnavailableMetadata(unavailableFallbackTitle("collection", DEFAULT_APP_LOCALE));
  }
  const locale = slug as AppLocale;
  const filters = parseCatalogSearchParams(await searchParams);
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const [result, seoResult, siteOg, storefront] = await Promise.all([
    getCollectionPageByHandle(locale, handle, isEnabled),
    getSiteSeo(locale, isEnabled),
    resolveSiteOgImage(locale, isEnabled),
    getStorefrontCollectionByHandle(handle, locale),
  ]);
  if ("errors" in result || !result.data.collectionPage) {
    return buildUnavailableMetadata(unavailableFallbackTitle("collection", locale));
  }
  if (!storefront) {
    return buildUnavailableMetadata(unavailableFallbackTitle("collection", locale));
  }
  const page = result.data.collectionPage;
  const identity = buildSiteIdentity({ seo: pickSiteSeo(seoResult) });
  const meta = buildDatoPageMetadata({
    path: collectionPagePath(locale, handle),
    seoMetaTags: page._seoMetaTags,
    faviconMetaTags: result.data._site.faviconMetaTags,
    seoSettingsSocial: page.seo,
    fallbackTitle: page.title,
    fallbackOgImage: page.seo?.image?.url ?? storefront?.image?.url ?? siteOg,
    fallbackDescription: page.description?.trim() || identity.description,
    hreflangPaths: buildLocaleAlternatePaths((l) => collectionPagePath(l, handle)),
  });
  return catalogListingShouldNoIndex(filters) ? withCatalogListingNoIndex(meta) : meta;
}

export default async function CollectionPlpPage({ params, searchParams }: CollectionPlpProps) {
  const { slug, handle } = await params;
  if (!isAppLocale(slug) || !handle.trim()) {
    notFound();
  }
  const locale = slug as AppLocale;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const filters = parseCatalogSearchParams(await searchParams);
  const [result, catalog, storefront, pages, collectionCopy, filtersCopy, cartCopy] =
    await Promise.all([
      getCollectionPageByHandle(locale, handle, isEnabled),
      getCollectionsIndexPage(locale, isEnabled),
      getStorefrontCollectionByHandle(handle, locale),
      getProductPageCards(locale, isEnabled),
      getCollectionCopy(locale),
      getCatalogFiltersCopy(locale),
      getCartCopy(locale),
    ]);

  if ("errors" in result || !result.data.collectionPage) {
    notFound();
  }
  if (!storefront) {
    notFound();
  }

  const page = result.data.collectionPage;
  const enrichedProducts = enrichCatalogProducts(storefront.products, pages);
  const filteredProducts = filterAndSortCatalogProducts(enrichedProducts, filters);
  const enrichedStorefront = {
    ...storefront,
    products: filteredProducts,
  };
  const quickAdd = resolveCatalogQuickAdd(locale, addToCart, cartCopy);
  return (
    <CollectionPageArticle
      locale={locale}
      handle={page.shopifyHandle?.trim() || handle}
      title={page.title?.trim() || handle}
      description={page.description?.trim() || null}
      catalogPath={collectionsIndexPath(locale, catalog)}
      catalogLabel={collectionsIndexLabel(catalog)}
      storefront={enrichedStorefront}
      catalogProducts={enrichedProducts}
      filteredProducts={filteredProducts}
      emptyLabel={collectionCopy.empty}
      filters={filters}
      filtersCopy={filtersCopy}
      quickAdd={quickAdd}
    />
  );
}
