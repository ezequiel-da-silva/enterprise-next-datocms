"use client";

import { AddToCartButton, type AddToCartAction, type AddToCartCopy } from "@/components/patterns/add-to-cart-button";
import {
  type BackInStockAction,
} from "@/components/patterns/back-in-stock-form";
import { BuyNowButton, type BuyNowAction, type BuyNowCopy } from "@/components/patterns/buy-now-button";
import type { QuantityStepperLabels } from "@/components/molecules/quantity-stepper";
import {
  B2bQuoteButton,
  buildB2bWhatsappHref,
} from "@/components/patterns/pdp-volume-b2b-selector";
import { ProductBuyBox } from "@/components/patterns/product-buy-box";
import { resolveVolumePricing } from "@/core/use-cases/volume-pricing";
import { formatStorefrontMoney } from "@/lib/shopify/format-money";
import { ProductMediaGallery } from "@/components/patterns/product-media-gallery";
import { type ProductGalleryItem } from "@/lib/shopify/product-gallery-items";
import type { ShippingEstimateCopy } from "@/lib/i18n/shipping-estimate-copy";
import { formatPixHint } from "@/lib/shopify/format-pix-hint";
import { ProductStickyBuyBarLazy } from "@/components/patterns/product-sticky-buy-bar-lazy";
import type { AppLocale } from "@/constants/i18n";
import { resolveProductImageAlt } from "@/lib/a11y/product-image-alt";
import { trackViewItem } from "@/lib/analytics/ecommerce";
import type { ProductGalleryCopy } from "@/lib/i18n/product-gallery-copy";
import { formatInstallmentHint } from "@/lib/shopify/format-installment-hint";
import {
  matchesAll,
  selectionOf,
} from "@/lib/shopify/product-variant-selection";
import type { WishlistItem } from "@/lib/wishlist/types";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export type ProductPickerImage = {
  url: string;
  alt: string;
  width: number;
  height: number;
};

export type ProductPickerVariant = {
  id: string;
  available: boolean;
  priceLabel: string;
  /** Formatted Storefront compare-at when strictly above `price`; otherwise null. */
  compareAtPriceLabel: string | null;
  /** Integer percent off (1–99) matching `compareAtPriceLabel`. */
  discountPercent: number | null;
  availabilityLabel: string;
  options: { name: string; value: string }[];
  image: ProductPickerImage | null;
  quantityAvailable: number | null;
  /** GA4 item_id (product handle). */
  itemId: string;
  itemName: string;
  price: number;
  currency: string;
  itemVariant?: string;
  sku?: string | null;
};

export type ProductPickerCopy = {
  thumbnailLabel: string;
  unavailableSuffix: string;
};

export type ProductPickerCart = {
  action: AddToCartAction;
  locale: AppLocale;
  cartHref: string;
  copy: AddToCartCopy;
  buyNowAction?: BuyNowAction;
  buyNowCopy?: BuyNowCopy;
  /** Server Action for OOS notify-me; omit to hide the form. */
  backInStockAction?: BackInStockAction;
};

export type ProductPickerWishlist = {
  locale: AppLocale;
  item: Omit<WishlistItem, "savedAt">;
};

type ProductVariantPickerProps = {
  variants: ProductPickerVariant[];
  images: ProductPickerImage[];
  /** Precomputed on the server (`buildPdpGalleryItems`); required for the gallery. */
  galleryItems: ProductGalleryItem[];
  galleryCopy: ProductGalleryCopy;
  copy: ProductPickerCopy;
  /** Only set when the cart is enabled and every variant id is a Shopify ProductVariant gid. */
  cart?: ProductPickerCart;
  /** Product snapshot for localStorage wishlist (handle-level, not per variant). */
  wishlist?: ProductPickerWishlist;
  lowStockTemplate: string;
  /** CMS `product_page.badge` label (localized); omit when absent. */
  badgeLabel?: string | null;
  /** `market_policy` shipping line; omit when incomplete. */
  shippingTrust?: string | null;
  /** Free-returns line when `returnFees=free`. */
  returnsTrust?: string | null;
  /** Commercial / legal warranty cue under returns. */
  warrantyTrust?: string | null;
  /** Label + href for the refund policy page (under returns). */
  refundPolicyLink?: string | null;
  refundPolicyHref?: string | null;
  /** In-page jump links when specs / size chart exist on the PDP. */
  viewSpecsLabel?: string | null;
  viewSizeGuideLabel?: string | null;
  /** Already resolved on the server (`ui_string` or the built-in PDP copy). */
  checkoutTrust: string;
  /** PT-only payment microcopy (PIX/parcelas); empty for other locales. */
  paymentHint?: string | null;
  /** PT buy-box locale for installment math + CEP estimate. */
  buyBoxLocale?: AppLocale;
  /** `market_policy.installment_count` (BR). */
  installmentCount?: number | null;
  /** `market_policy.installment_multiplier` (BR). */
  installmentMultiplier?: number | null;
  /** `market_policy.pix_discount_percent` (BR); omit/null hides the Pix line. */
  pixDiscountPercent?: number | null;
  /** CEP form copy for the BR shipping simulator (localized by page locale). */
  shippingEstimateCopy?: ShippingEstimateCopy | null;
  /** Labels of the −/+ quantity control. */
  quantityLabels: QuantityStepperLabels;
  /** Label next to the estimated volume total. */
  estimatedTotalLabel: string;
  /** WhatsApp B2B number; enables the 15+ card and the quote CTA. */
  whatsappB2bPhone?: string | null;
  /** When true, volume "% OFF" badges / sticky pill are shown (Admin discounts confirmed live). */
  showVolumeDiscountBadges?: boolean;
  /** Server-rendered blocks shown between the price and the options (offer stack / social). */
  buyBoxExtras?: ReactNode;
  /** Compact guarantee placed right under the ATC trust strip on mobile (`lg:hidden` inside). */
  buyBoxTrustNearCta?: ReactNode;
};

/**
 * Thin PDP client orchestrator: variant selection, gallery sync, sticky ATC.
 * Buy-box markup lives in `ProductBuyBox`; gallery stays in `ProductMediaGallery`.
 */
export function ProductVariantPicker({
  variants,
  images,
  galleryItems,
  galleryCopy,
  copy,
  cart,
  wishlist,
  lowStockTemplate,
  badgeLabel = null,
  shippingTrust = null,
  returnsTrust = null,
  warrantyTrust = null,
  refundPolicyLink = null,
  refundPolicyHref = null,
  viewSpecsLabel = null,
  viewSizeGuideLabel = null,
  checkoutTrust,
  paymentHint = null,
  buyBoxLocale,
  installmentCount = null,
  installmentMultiplier = null,
  pixDiscountPercent = null,
  shippingEstimateCopy = null,
  quantityLabels,
  estimatedTotalLabel,
  whatsappB2bPhone = null,
  showVolumeDiscountBadges = false,
  buyBoxExtras = null,
  buyBoxTrustNearCta = null,
}: ProductVariantPickerProps) {
  const initial = variants.find((variant) => variant.available) ?? variants[0];
  const [selection, setSelection] = useState<Record<string, string>>(() => selectionOf(initial));
  const [activeImageUrl, setActiveImageUrl] = useState<string | null>(
    initial?.image?.url ?? images[0]?.url ?? null,
  );
  const [stickyVisible, setStickyVisible] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const primaryAtcRef = useRef<HTMLDivElement>(null);

  const selected = variants.find((variant) => matchesAll(variant, selection)) ?? initial;
  const b2bPhone = whatsappB2bPhone?.trim() || null;
  const b2bEnabled = Boolean(b2bPhone);
  const volumePricingEnabled = showVolumeDiscountBadges;
  const pricingLive = resolveVolumePricing(selected?.price ?? 0, quantity, {
    b2bEnabled: volumePricingEnabled && b2bEnabled,
  });
  const listUnit = selected?.price ?? 0;
  const pricing = volumePricingEnabled
    ? pricingLive
    : {
        ...pricingLive,
        unitPriceFinal: listUnit,
        totalPriceFinal: Math.round((listUnit * quantity + Number.EPSILON) * 100) / 100,
        savingsTotal: 0,
        isB2bLocked: false,
      };
  const stickyPriceLabel =
    selected && quantity > 1 && !pricing.isB2bLocked
      ? formatStorefrontMoney(
          cart?.locale ?? "en",
          pricing.totalPriceFinal.toFixed(2),
          selected.currency,
        )
      : (selected?.priceLabel ?? "");
  const stickyDiscountBadge =
    volumePricingEnabled && pricing.tier.discountPercent > 0 && !pricing.isB2bLocked
      ? `-${pricing.tier.discountPercent}% OFF`
      : null;
  const scrollToBuyBox = useCallback(() => {
    primaryAtcRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);
  const buyNowEnabled = Boolean(cart?.buyNowAction && cart?.buyNowCopy);
  const addToCartItem = selected
    ? {
        item_id: selected.itemId,
        item_name: selected.itemName,
        price: selected.price,
        quantity,
        item_variant: selected.itemVariant,
      }
    : undefined;
  const b2bHref =
    b2bPhone && cart && selected
      ? buildB2bWhatsappHref({
          locale: cart.locale,
          phone: b2bPhone,
          productTitle: selected.itemName,
          sku: selected.sku?.trim() || selected.itemId,
          quantity,
        })
      : null;

  const installmentHint =
    buyBoxLocale === "pt" && selected
      ? formatInstallmentHint(
          buyBoxLocale,
          selected.price,
          selected.currency,
          installmentCount,
          installmentMultiplier,
        )
      : null;
  const pixHint =
    buyBoxLocale === "pt" && selected
      ? formatPixHint(buyBoxLocale, selected.price, selected.currency, pixDiscountPercent)
      : null;

  useEffect(() => {
    if (!selected) return;
    trackViewItem({
      currency: selected.currency,
      value: selected.price,
      items: [
        {
          item_id: selected.itemId,
          item_name: selected.itemName,
          price: selected.price,
          quantity: 1,
          item_variant: selected.itemVariant,
        },
      ],
    });
  }, [
    selected?.id,
    selected?.currency,
    selected?.price,
    selected?.itemId,
    selected?.itemName,
    selected?.itemVariant,
  ]);

  useEffect(() => {
    const wrapper = primaryAtcRef.current;
    if (!wrapper || typeof IntersectionObserver === "undefined") return;

    // Observe the primary CTA control, not the tall buy-box wrapper (quantity + secondary ATC).
    const target =
      wrapper.querySelector<HTMLElement>('button[type="submit"], a[href], button') ?? wrapper;

    const desktopHeaderMq =
      typeof window.matchMedia === "function" ? window.matchMedia("(min-width: 1024px)") : null;

    // IntersectionObserver only accepts px/% — not rem (throws TypeError otherwise).
    const rootMarginForViewport = () =>
      desktopHeaderMq?.matches ? "-64px 0px 0px 0px" : "0px";

    const isOffscreen = (el: HTMLElement, topInsetPx: number) => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      return rect.bottom <= topInsetPx || rect.top >= vh;
    };

    const syncFromRect = () => {
      const topInset = desktopHeaderMq?.matches ? 64 : 0;
      setStickyVisible(isOffscreen(target, topInset));
    };

    // First paint: sticky must show if the CTA is already below the fold (short mobile).
    syncFromRect();

    let observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setStickyVisible(!entry.isIntersecting);
      },
      { root: null, rootMargin: rootMarginForViewport(), threshold: 0 },
    );
    observer.observe(target);

    const rebind = () => {
      observer.disconnect();
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry) setStickyVisible(!entry.isIntersecting);
        },
        { root: null, rootMargin: rootMarginForViewport(), threshold: 0 },
      );
      observer.observe(target);
      syncFromRect();
    };

    desktopHeaderMq?.addEventListener("change", rebind);
    return () => {
      desktopHeaderMq?.removeEventListener("change", rebind);
      observer.disconnect();
    };
  }, [cart, selected?.id]);

  function choose(name: string, value: string) {
    const next = { ...selection, [name]: value };
    const variant =
      variants.find((candidate) => matchesAll(candidate, next)) ??
      variants.find((candidate) => candidate.options.some((o) => o.name === name && o.value === value));
    if (!variant) return;
    setSelection(selectionOf(variant));
    if (variant.image) setActiveImageUrl(variant.image.url);
  }

  function isValueAvailable(name: string, value: string): boolean {
    const next = { ...selection, [name]: value };
    return variants.some((variant) => variant.available && matchesAll(variant, next));
  }

  return (
    <div className="mt-3 grid gap-3 lg:mt-6 lg:grid-cols-2 lg:items-start lg:gap-10">
      <ProductMediaGallery
        items={galleryItems}
        activeImageUrl={activeImageUrl}
        onActiveImageUrlChange={setActiveImageUrl}
        thumbnailLabel={copy.thumbnailLabel}
        galleryCopy={galleryCopy}
      />

      <ProductBuyBox
        variants={variants}
        selection={selection}
        selected={selected}
        onChoose={choose}
        isValueAvailable={isValueAvailable}
        quantity={quantity}
        onQuantityChange={setQuantity}
        pricing={pricing}
        volumePricingEnabled={volumePricingEnabled}
        b2bEnabled={b2bEnabled}
        b2bHref={b2bHref}
        buyNowEnabled={buyNowEnabled}
        addToCartItem={addToCartItem}
        primaryAtcRef={primaryAtcRef}
        copy={copy}
        cart={cart}
        wishlist={wishlist}
        lowStockTemplate={lowStockTemplate}
        badgeLabel={badgeLabel}
        shippingTrust={shippingTrust}
        returnsTrust={returnsTrust}
        warrantyTrust={warrantyTrust}
        refundPolicyLink={refundPolicyLink}
        refundPolicyHref={refundPolicyHref}
        viewSpecsLabel={viewSpecsLabel}
        viewSizeGuideLabel={viewSizeGuideLabel}
        checkoutTrust={checkoutTrust}
        paymentHint={paymentHint}
        buyBoxLocale={buyBoxLocale}
        installmentHint={installmentHint}
        pixHint={pixHint}
        shippingEstimateCopy={shippingEstimateCopy}
        quantityLabels={quantityLabels}
        estimatedTotalLabel={estimatedTotalLabel}
        showVolumeDiscountBadges={showVolumeDiscountBadges}
        buyBoxExtras={buyBoxExtras}
        buyBoxTrustNearCta={buyBoxTrustNearCta}
      />

      {cart && selected ? (
        <>
          <span hidden data-product-sticky-bar="" />
          <ProductStickyBuyBarLazy
            title={selected.itemName}
            priceLabel={stickyPriceLabel}
            discountBadge={stickyDiscountBadge}
            thumbnailUrl={selected.image?.url ?? images[0]?.url ?? null}
            thumbnailAlt={resolveProductImageAlt(
              selected.image?.alt ?? images[0]?.alt,
              selected.itemName,
            )}
            visible={stickyVisible}
          >
            {pricing.isB2bLocked && b2bHref ? (
              <B2bQuoteButton locale={cart.locale} href={b2bHref} className="min-h-12 w-auto" />
            ) : buyNowEnabled && cart.buyNowAction && cart.buyNowCopy ? (
              <BuyNowButton
                action={cart.buyNowAction}
                variantId={selected.id}
                available={selected.available}
                locale={cart.locale}
                copy={cart.buyNowCopy}
                quantity={quantity}
                variant="primary"
                className="min-h-12 w-auto"
                onError={scrollToBuyBox}
              />
            ) : (
              <AddToCartButton
                action={cart.action}
                variantId={selected.id}
                available={selected.available}
                locale={cart.locale}
                cartHref={cart.cartHref}
                copy={cart.copy}
                currency={selected.currency}
                quantity={quantity}
                item={addToCartItem}
              />
            )}
          </ProductStickyBuyBarLazy>
        </>
      ) : null}
    </div>
  );
}