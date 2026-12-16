import { submitBackInStock } from "@/app/actions/back-in-stock";
import { addToCart, buyNow } from "@/app/actions/cart";
import { ArchivedProductFallback } from "@/components/patterns/archived-product-fallback";
import { ProductPageArticle } from "@/components/patterns/product-page-article";
import { ProductPdpBelowFold } from "@/components/patterns/product-pdp-below-fold";
import type { ProductQuestionItem } from "@/components/patterns/product-qa-section";
import { parseReviewMedia } from "@/lib/datocms/parse-review-media";
import type { ProductReviewItem } from "@/components/patterns/product-reviews-section";
import type { AppLocale } from "@/constants/i18n";
import { DEFAULT_APP_LOCALE, isAppLocale } from "@/constants/i18n";
import { getMarketPolicy } from "@/infra/datocms/get-market-policy";
import { getProductCommerceMeta } from "@/infra/datocms/get-product-commerce-meta";
import { getProductPageByHandle } from "@/infra/datocms/get-product-page";
import { getCartCopy, getPdpCopy } from "@/infra/datocms/get-ui-strings";
import { shopifyCountryFromLocale } from "@/lib/shopify/locale-map";
import { areVolumeCheckoutDiscountsLive } from "@/lib/shopify/volume-discounts-live";
import { getProductsIndexPage, productsIndexLabel, productsIndexPath } from "@/infra/datocms/get-products-index-page";
import { productPagePath } from "@/lib/datocms/product-page-path";
import { getStaticParamsProductPages } from "@/infra/datocms/static-params";
import { getStorefrontProductByHandle } from "@/infra/shopify/storefront";
import { getSiteSeo, pickSiteSeo } from "@/infra/datocms/get-site-seo";
import { resolveSiteOgImage } from "@/lib/seo/resolve-site-og-image";
import {
  buildDatoPageMetadata,
  withProductUnavailableNoIndex,
} from "@/lib/seo/build-dato-page-metadata";
import { buildNotFoundMetadata } from "@/lib/seo/build-not-found-metadata";
import { buildLocaleAlternatePaths } from "@/lib/seo/hreflang";
import { buildSiteIdentity } from "@/lib/seo/site-identity";
import { isIndexableShopifyStatus } from "@/lib/shopify/is-indexable-shopify-status";
import { INCLUDE_DRAFTS_PUBLIC } from "@/lib/datocms/include-drafts";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";


type ProductPdpProps = {
  params: Promise<{ slug: string; handle: string }>;
};

function readEditingUrl(page: { _editingUrl?: string | null }): string | null {
  const url = page._editingUrl?.trim();
  return url || null;
}

export async function generateStaticParams() {
  return getStaticParamsProductPages();
}

export async function generateMetadata({ params }: ProductPdpProps): Promise<Metadata> {
  const { slug, handle } = await params;
  if (!isAppLocale(slug) || !handle.trim()) {
    return buildNotFoundMetadata(isAppLocale(slug) ? slug : DEFAULT_APP_LOCALE);
  }
  const locale = slug as AppLocale;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const [result, seoResult, siteOg, storefront, commerceMeta] = await Promise.all([
    getProductPageByHandle(locale, handle, isEnabled),
    getSiteSeo(locale, isEnabled),
    resolveSiteOgImage(locale, isEnabled),
    getStorefrontProductByHandle(handle, locale),
    getProductCommerceMeta(handle, isEnabled),
  ]);
  if ("errors" in result || !result.data.productPage) {
    return buildNotFoundMetadata(locale);
  }
  const page = result.data.productPage;
  const identity = buildSiteIdentity({ seo: pickSiteSeo(seoResult) });
  const meta = buildDatoPageMetadata({
    path: productPagePath(locale, handle),
    seoMetaTags: page._seoMetaTags,
    faviconMetaTags: result.data._site.faviconMetaTags,
    seoSettingsSocial: page.seo,
    fallbackTitle: page.title,
    fallbackOgImage: page.seo?.image?.url ?? storefront?.featuredImage?.url ?? siteOg,
    fallbackDescription: page.description?.trim() || identity.description,
    hreflangPaths: buildLocaleAlternatePaths((l) => productPagePath(l, handle)),
    openGraphType: "product",
  });
  if (!isIndexableShopifyStatus(commerceMeta?.shopifyStatus)) {
    return withProductUnavailableNoIndex(meta);
  }
  return meta;
}

export default async function ProductPdpPage({ params }: ProductPdpProps) {
  const { slug, handle } = await params;
  if (!isAppLocale(slug) || !handle.trim()) {
    notFound();
  }
  const locale = slug as AppLocale;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const [result, catalog, storefront, cartCopy, pdpCopy, marketPolicy, commerceMeta] =
    await Promise.all([
      getProductPageByHandle(locale, handle, isEnabled),
      getProductsIndexPage(locale, isEnabled),
      getStorefrontProductByHandle(handle, locale),
      getCartCopy(locale),
      getPdpCopy(locale),
      getMarketPolicy(shopifyCountryFromLocale(locale)),
      getProductCommerceMeta(handle, isEnabled),
    ]);

  if ("errors" in result || !result.data.productPage) {
    notFound();
  }

  const page = result.data.productPage;
  const shopifyStatus = commerceMeta?.shopifyStatus ?? "ACTIVE";
  if (shopifyStatus === "ARCHIVED" || shopifyStatus === "DRAFT") {
    const primaryCollection = commerceMeta?.primaryCollectionHandle;
    if (commerceMeta?.redirectToCollectionOnArchive && primaryCollection) {
      permanentRedirect(`/${locale}/collections/${primaryCollection}`);
    }
    return (
      <ArchivedProductFallback
        locale={locale}
        productTitle={page.title?.trim() || handle}
        collectionPath={
          primaryCollection
            ? `/${locale}/collections/${primaryCollection}`
            : productsIndexPath(locale, catalog)
        }
        similarProducts={[]}
      />
    );
  }
  const primaryCollectionHandle = commerceMeta?.primaryCollectionHandle?.trim() || null;
  const productHandle = page.shopifyHandle?.trim() || handle;
  const reviews: ProductReviewItem[] = (page.reviews ?? [])
    .filter((row): row is NonNullable<typeof row> => Boolean(row?.id))
    .map((row) => ({
      id: row.id,
      authorName: row.authorName?.trim() || "Anonymous",
      rating: typeof row.rating === "number" ? row.rating : 0,
      title: row.title?.trim() || null,
      comment: row.comment?.trim() || "",
      verifiedRider: row.verifiedRider === true,
      date: typeof row.date === "string" ? row.date : row.date != null ? String(row.date) : null,
      media: parseReviewMedia(row.media, `${row.authorName?.trim() || "Anonymous"} — ${page.title?.trim() || handle}`),
      editingUrl: row._editingUrl?.trim() || null,
    }))
    .filter((row) => row.authorName || row.comment);
  const questions: ProductQuestionItem[] = (page.questions ?? [])
    .filter((row): row is NonNullable<typeof row> => Boolean(row?.id))
    .map((row) => ({
      id: row.id,
      question: row.question?.trim() || "",
      answer: row.answer?.trim() || "",
      editingUrl: row._editingUrl?.trim() || null,
    }))
    .filter((row) => row.question && row.answer);
  const belfortObjections = commerceMeta?.objecoesBelfort ?? [];

  return (
    <ProductPageArticle
      locale={locale}
      handle={productHandle}
      title={page.title?.trim() || handle}
      description={page.description?.trim() || null}
      badge={page.badge}
      catalogPath={productsIndexPath(locale, catalog)}
      catalogLabel={productsIndexLabel(catalog)}
      storefront={storefront}
      addToCartAction={addToCart}
      buyNowAction={buyNow}
      backInStockAction={submitBackInStock}
      cartCopy={cartCopy}
      pdpCopy={pdpCopy}
      marketPolicy={marketPolicy}
      contentLinkGroup={isEnabled}
      recordId={page.id}
      editingUrl={readEditingUrl(page)}
      specs={{
        profile: page.profile,
        flex: page.flex,
        terrain: page.terrain,
        riderLevel: page.riderLevel,
        coreMaterial: page.coreMaterial,
      }}
      sizeChart={page.sizeChart}
      reviews={reviews}
      questions={questions}
      hormoziOffer={commerceMeta?.ofertaHormozi ?? null}
      belfortObjections={belfortObjections}
      whatsappB2bPhone={process.env.NEXT_PUBLIC_WHATSAPP_B2B_PHONE?.trim() || null}
      showVolumeDiscountBadges={areVolumeCheckoutDiscountsLive()}
      belowFold={
        <Suspense
          fallback={
            <div className="mt-12 space-y-4" aria-busy="true">
              <div className="h-8 w-48 animate-pulse rounded bg-muted" />
              <div className="h-32 w-full animate-pulse rounded bg-muted" />
            </div>
          }
        >
          <ProductPdpBelowFold
            locale={locale}
            handle={productHandle}
            primaryCollectionHandle={primaryCollectionHandle}
            reviews={reviews}
            questions={questions}
            belfortObjections={belfortObjections}
            pdpCopy={pdpCopy}
            cartCopy={cartCopy}
          />
        </Suspense>
      }
    />
  );
}
