import { Container } from "@/components/atoms/container";
import type { AddToCartAction } from "@/components/patterns/add-to-cart-button";
import type { BackInStockAction } from "@/components/patterns/back-in-stock-form";
import type { BuyNowAction } from "@/components/patterns/buy-now-button";
import { BreadcrumbNav } from "@/components/patterns/breadcrumb-nav";
import { PdpConversionBlocks } from "@/components/patterns/pdp-conversion-blocks";
import { PdpVolumeB2bSelector } from "@/components/patterns/pdp-volume-b2b-selector";
import { ProductQaSection, type ProductQuestionItem } from "@/components/patterns/product-qa-section";
import type { BelfortObjectionItem, HormoziOffer } from "@/core/entities/shopify-metafields";
import { ProductReviewsSection, type ProductReviewItem } from "@/components/patterns/product-reviews-section";
import { ProductSizeGuide } from "@/components/patterns/product-size-guide";
import { ProductSpecsTable, type ProductSpecValues } from "@/components/patterns/product-specs-table";
import { pdpGalleryPreloadProps } from "@/lib/datocms-image-loader";
import { resolveGalleryMainImageUrl, toGalleryItemsFromMedia } from "@/lib/shopify/product-gallery-items";
import { preload } from "react-dom";
import {
  ProductVariantPicker,
  type ProductPickerCart,
  type ProductPickerImage,
  type ProductPickerVariant,
  type ProductPickerWishlist,
} from "@/components/patterns/product-variant-picker";
import { RecentlyViewedSection } from "@/components/patterns/recently-viewed-section";
import { RecentlyViewedTracker } from "@/components/patterns/recently-viewed-tracker";
import { JsonLdScript } from "@/components/patterns/seo-manager";
import { ShopifyCdnPreconnect } from "@/components/patterns/shopify-cdn-preconnect";
import type { AppLocale } from "@/constants/i18n";
import { isShopifyVariantId } from "@/core/entities/cart";
import type { StorefrontProduct, StorefrontProductImage } from "@/infra/shopify/storefront";
import { cmsRecordAttrs } from "@/lib/datocms/cms-block-attrs";
import { parseSizeChart } from "@/lib/datocms/parse-size-chart";
import { productPagePath } from "@/lib/datocms/product-page-path";
import type { CartCopy } from "@/lib/i18n/cart-copy";
import { snowboardBadgeLabel, type PdpCopy } from "@/lib/i18n/pdp-copy";
import { formatProductSpecEyebrow } from "@/lib/i18n/product-spec-eyebrow";
import { PRODUCT_GALLERY_COPY } from "@/lib/i18n/product-gallery-copy";
import { SHIPPING_ESTIMATE_COPY_PT } from "@/lib/i18n/shipping-estimate-copy";
import {
  currencyForShopifyCountry,
  formatMarketPolicyTrust,
} from "@/lib/seo/format-market-policy-trust";
import type { MarketPolicy } from "@/lib/seo/merchant-policy";
import { buildProductPageJsonLd } from "@/lib/seo/build-product-page-jsonld";
import { getOrganizationName } from "@/lib/seo/site-config";
import { crumbsToNavItems, homeBreadcrumbLabel } from "@/lib/seo/breadcrumb-labels";
import { cartPath, isCartEnabled } from "@/lib/shopify/cart-cookie";
import { resolveCompareAtDeal } from "@/lib/shopify/compare-at-price";
import { shopifyCountryFromLocale } from "@/lib/shopify/locale-map";
import { formatStorefrontMoney } from "@/lib/shopify/format-money";

type ProductPageArticleProps = {
  locale: AppLocale;
  handle: string;
  title: string;
  description: string | null;
  /** Raw `product_page.badge` api key from CDA. */
  badge?: string | null;
  catalogPath: string;
  catalogLabel: string;
  storefront: StorefrontProduct | null;
  /** Server Action do carrinho; sem ela (ou com a flag desligada) o botão não aparece. */
  addToCartAction?: AddToCartAction;
  /** Ephemeral checkout; omit when cart is disabled. */
  buyNowAction?: BuyNowAction;
  /** OOS notify-me; omit to keep the sold-out ATC only. */
  backInStockAction?: BackInStockAction;
  /** Resolved in `app/` (CMS `ui_string` over the built-in copy). */
  cartCopy: CartCopy;
  /** Resolved in `app/` (CMS `ui_string` over the built-in copy). */
  pdpCopy: PdpCopy;
  /** Shipping/returns of the locale's market (Dato `market_policy`); `null` omits both JSON-LD blocks. */
  marketPolicy: MarketPolicy | null;
  contentLinkGroup: boolean;
  recordId: string;
  editingUrl: string | null;
  specs: ProductSpecValues;
  sizeChart: unknown;
  reviews?: ProductReviewItem[];
  questions?: ProductQuestionItem[];
  hormoziOffer?: HormoziOffer | null;
  belfortObjections?: BelfortObjectionItem[];
  whatsappB2bPhone?: string | null;
};

function availabilityLabel(copy: PdpCopy, available: boolean): string {
  return available ? copy.inStock : copy.soldOut;
}

function toPickerImage(image: StorefrontProductImage | null, fallbackAlt: string): ProductPickerImage | null {
  if (!image?.url) return null;
  return {
    url: image.url,
    alt: image.altText?.trim() || fallbackAlt,
    width: image.width && image.width > 0 ? image.width : 800,
    height: image.height && image.height > 0 ? image.height : 800,
  };
}

function parsePrice(amount: string): number {
  const value = Number(amount);
  return Number.isFinite(value) ? value : 0;
}

function variantLabel(options: { name: string; value: string }[], fallbackTitle?: string): string | undefined {
  if (options.length > 0) {
    return options.map((option) => `${option.name}: ${option.value}`).join(" · ");
  }
  const trimmed = fallbackTitle?.trim();
  return trimmed && trimmed !== "Default Title" ? trimmed : undefined;
}

function pickerVariants(locale: AppLocale, title: string, storefront: StorefrontProduct, copy: PdpCopy): ProductPickerVariant[] {
  const itemId = storefront.handle || storefront.id;
  if (storefront.variants.length === 0) {
    const price = storefront.priceRange.minVariantPrice;
    const deal = resolveCompareAtDeal(locale, price, storefront.compareAtPriceRange?.minVariantPrice);
    return [
      {
        id: storefront.id,
        available: storefront.availableForSale,
        priceLabel: formatStorefrontMoney(locale, price.amount, price.currencyCode),
        compareAtPriceLabel: deal?.compareAtPriceLabel ?? null,
        discountPercent: deal?.discountPercent ?? null,
        availabilityLabel: availabilityLabel(copy, storefront.availableForSale),
        options: [],
        image: null,
        quantityAvailable: null,
        itemId,
        itemName: title,
        price: parsePrice(price.amount),
        currency: price.currencyCode || "USD",
      },
    ];
  }
  return storefront.variants.map((variant) => {
    const deal = resolveCompareAtDeal(locale, variant.price, variant.compareAtPrice);
    return {
      id: variant.id,
      available: variant.availableForSale,
      priceLabel: formatStorefrontMoney(locale, variant.price.amount, variant.price.currencyCode),
      compareAtPriceLabel: deal?.compareAtPriceLabel ?? null,
      discountPercent: deal?.discountPercent ?? null,
      availabilityLabel: availabilityLabel(copy, variant.availableForSale),
      options: variant.selectedOptions,
      image: toPickerImage(variant.image, `${title} — ${variant.title}`),
      quantityAvailable: variant.quantityAvailable,
      itemId,
      itemName: title,
      price: parsePrice(variant.price.amount),
      currency: variant.price.currencyCode || "USD",
      itemVariant: variantLabel(variant.selectedOptions, variant.title),
    };
  });
}

function pickerCart(
  locale: AppLocale,
  cartCopy: CartCopy,
  pdpCopy: PdpCopy,
  variants: ProductPickerVariant[],
  addToCartAction: AddToCartAction | undefined,
  buyNowAction: BuyNowAction | undefined,
  backInStockAction: BackInStockAction | undefined,
): ProductPickerCart | undefined {
  if (!addToCartAction || !isCartEnabled() || !variants.every((variant) => isShopifyVariantId(variant.id))) {
    return undefined;
  }
  const { addToCart, adding, soldOut, viewCart } = cartCopy;
  return {
    action: addToCartAction,
    locale,
    cartHref: cartPath(locale),
    copy: { addToCart, adding, soldOut, viewCart },
    buyNowAction,
    buyNowCopy: buyNowAction
      ? { buyNow: pdpCopy.buyNow, buying: pdpCopy.buying, soldOut: pdpCopy.soldOut }
      : undefined,
    backInStockAction,
  };
}

function pickerWishlist(
  locale: AppLocale,
  handle: string,
  title: string,
  storefront: StorefrontProduct,
): ProductPickerWishlist {
  const price = storefront.priceRange.minVariantPrice;
  const compareAt = storefront.compareAtPriceRange?.minVariantPrice;
  const deal = resolveCompareAtDeal(locale, price, compareAt);
  return {
    locale,
    item: {
      handle,
      title,
      imageUrl: storefront.featuredImage?.url ?? null,
      priceAmount: price.amount,
      currencyCode: price.currencyCode,
      compareAtAmount: deal && compareAt ? compareAt.amount : null,
    },
  };
}

function pickerImages(title: string, storefront: StorefrontProduct): ProductPickerImage[] {
  const source = storefront.images.length > 0 ? storefront.images : [storefront.featuredImage];
  return source.flatMap((image) => {
    const mapped = toPickerImage(image, title);
    return mapped ? [mapped] : [];
  });
}

export function ProductPageArticle({
  locale,
  handle,
  title,
  description,
  badge = null,
  catalogPath,
  catalogLabel,
  storefront,
  addToCartAction,
  buyNowAction,
  backInStockAction,
  cartCopy,
  pdpCopy,
  marketPolicy,
  contentLinkGroup,
  recordId,
  editingUrl,
  specs,
  sizeChart,
  reviews = [],
  questions = [],
  hormoziOffer = null,
  belfortObjections = [],
  whatsappB2bPhone = null,
}: ProductPageArticleProps) {
  const path = productPagePath(locale, handle);
  const jsonLd = buildProductPageJsonLd({
    locale,
    path,
    title,
    description,
    catalog: { name: catalogLabel, path: catalogPath },
    storefront,
    brandName: getOrganizationName(),
    policy: marketPolicy,
    reviews,
    questions,
  });
  const variants = storefront ? pickerVariants(locale, title, storefront, pdpCopy) : null;
  const sizeRows = parseSizeChart(sizeChart);
  const hasSpecs = Boolean(
    specs.profile?.trim() ||
      (specs.flex !== null && Number.isInteger(specs.flex)) ||
      specs.terrain?.trim() ||
      specs.riderLevel?.trim() ||
      specs.coreMaterial?.trim(),
  );
  const hasSizeGuide = sizeRows.length > 0;
  const trust = formatMarketPolicyTrust(
    locale,
    marketPolicy,
    currencyForShopifyCountry(shopifyCountryFromLocale(locale)),
  );
  const badgeLabel = snowboardBadgeLabel(locale, badge);
  const paymentHint = locale === "pt" ? pdpCopy.paymentHint.trim() || null : null;
  const specEyebrow = formatProductSpecEyebrow(locale, specs);
  if (storefront && variants) {
    const images = pickerImages(title, storefront);
    const initial = variants.find((variant) => variant.available) ?? variants[0];
    const lcpSrc = resolveGalleryMainImageUrl({
      mediaItems: toGalleryItemsFromMedia(storefront.media, title),
      images,
      variantImages: variants.flatMap((variant) => (variant.image ? [variant.image] : [])),
      activeImageUrl: initial?.image?.url ?? images[0]?.url ?? null,
    });
    if (lcpSrc) {
      const lcp = pdpGalleryPreloadProps(lcpSrc);
      preload(lcp.href, {
        as: "image",
        fetchPriority: "high",
        imageSrcSet: lcp.imageSrcSet,
        imageSizes: lcp.imageSizes,
      });
    }
  }
  const editorial = (
    <>
      <h1 className="type-display">{title}</h1>
      {specEyebrow ? (
        <p className="mt-2 text-sm text-muted-foreground">{specEyebrow}</p>
      ) : null}
      {description ? <p className="type-lead whitespace-pre-line">{description}</p> : null}
    </>
  );
  const techDetails = (
    <>
      <ProductSpecsTable
        locale={locale}
        labels={{
          profile: pdpCopy.specProfile,
          flex: pdpCopy.specFlex,
          terrain: pdpCopy.specTerrain,
          riderLevel: pdpCopy.specRiderLevel,
          core: pdpCopy.specCore,
        }}
        values={specs}
      />
      <ProductSizeGuide
        summary={pdpCopy.sizeGuideSummary}
        lengthLabel={pdpCopy.sizeLength}
        weightLabel={pdpCopy.sizeWeight}
        waistLabel={pdpCopy.sizeWaist}
        rows={sizeRows}
      />
    </>
  );

  return (
    <Container
      as="article"
      size="lg"
      name="ProductPage"
      className="py-12"
      data-datocms-content-link-boundary=""
      {...cmsRecordAttrs({ __typename: "ProductPageRecord", id: recordId })}
      {...(editingUrl ? { "data-datocms-content-link-url": editingUrl } : {})}
    >
      <ShopifyCdnPreconnect />
      <JsonLdScript graph={jsonLd} />
      <header className="space-y-4">
        <BreadcrumbNav
          locale={locale}
          items={crumbsToNavItems([
            { name: homeBreadcrumbLabel(locale), path: `/${locale}` },
            { name: catalogLabel, path: catalogPath },
            { name: title, path },
          ])}
        />
        {contentLinkGroup ? <div data-datocms-content-link-group="">{editorial}</div> : editorial}
      </header>

      {storefront && variants ? (
        <>
          <ProductVariantPicker
            variants={variants}
            images={pickerImages(title, storefront)}
            mediaItems={toGalleryItemsFromMedia(storefront.media, title)}
            galleryCopy={PRODUCT_GALLERY_COPY[locale]}
            copy={{ thumbnailLabel: pdpCopy.viewImage, unavailableSuffix: pdpCopy.unavailableSuffix }}
            cart={pickerCart(
              locale,
              cartCopy,
              pdpCopy,
              variants,
              addToCartAction,
              buyNowAction,
              backInStockAction,
            )}
            wishlist={pickerWishlist(locale, handle, title, storefront)}
            lowStockTemplate={pdpCopy.lowStockTemplate}
            badgeLabel={badgeLabel}
            shippingTrust={trust.shipping}
            returnsTrust={trust.returns}
            warrantyTrust={pdpCopy.warrantyTrust}
            refundPolicyLink={pdpCopy.refundPolicyLink}
            refundPolicyHref={`/${locale}/refund-policy`}
            viewSpecsLabel={hasSpecs ? pdpCopy.viewSpecs : null}
            viewSizeGuideLabel={hasSizeGuide ? pdpCopy.viewSizeGuide : null}
            checkoutTrust={pdpCopy.checkoutTrust}
            paymentHint={paymentHint}
            buyBoxLocale={locale}
            installmentCount={marketPolicy?.installmentCount ?? null}
            installmentMultiplier={marketPolicy?.installmentMultiplier ?? null}
            pixDiscountPercent={marketPolicy?.pixDiscountPercent ?? null}
            shippingEstimateCopy={locale === "pt" ? SHIPPING_ESTIMATE_COPY_PT : null}
          />
          {addToCartAction && whatsappB2bPhone && isCartEnabled() && variants[0]?.id && isShopifyVariantId(variants[0].id) ? (
            <PdpVolumeB2bSelector
              locale={locale}
              variantId={variants[0].id}
              sku={storefront.variants[0]?.sku?.trim() || handle}
              productTitle={title}
              unitPrice={Number(storefront.priceRange.minVariantPrice.amount) || 0}
              currencyCode={storefront.priceRange.minVariantPrice.currencyCode || "BRL"}
              whatsappB2bPhone={whatsappB2bPhone}
              addToCartAction={addToCartAction}
            />
          ) : null}
          <PdpConversionBlocks
            locale={locale}
            currencyCode={storefront.priceRange.minVariantPrice.currencyCode || "BRL"}
            currentPrice={Number(storefront.priceRange.minVariantPrice.amount) || 0}
            hormoziOffer={hormoziOffer}
            objections={belfortObjections}
          />
        </>
      ) : null}

      {techDetails}

      <ProductReviewsSection locale={locale} reviews={reviews} copy={pdpCopy} />
      <ProductQaSection questions={questions} copy={pdpCopy} />

      <RecentlyViewedTracker handle={handle} />
      <RecentlyViewedSection
        locale={locale}
        title={cartCopy.recentlyViewedTitle}
        excludeHandle={handle}
        className="mt-12 space-y-4"
      />
    </Container>
  );
}
