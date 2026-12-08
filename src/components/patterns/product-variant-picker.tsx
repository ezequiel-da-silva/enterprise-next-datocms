"use client";

import { AddToCartButton, type AddToCartAction, type AddToCartCopy } from "@/components/patterns/add-to-cart-button";
import {
  BackInStockForm,
  type BackInStockAction,
} from "@/components/patterns/back-in-stock-form";
import { BuyNowButton, type BuyNowAction, type BuyNowCopy } from "@/components/patterns/buy-now-button";
import { LowStockBadge } from "@/components/patterns/low-stock-badge";
import { QuantityStepper, type QuantityStepperLabels } from "@/components/molecules/quantity-stepper";
import {
  B2bQuoteButton,
  PdpVolumeB2bSelector,
  buildB2bWhatsappHref,
} from "@/components/patterns/pdp-volume-b2b-selector";
import { CART_MAX_QUANTITY } from "@/core/entities/cart";
import { resolveVolumePricing } from "@/core/use-cases/volume-pricing";
import { formatStorefrontMoney } from "@/lib/shopify/format-money";
import { ProductMediaGallery } from "@/components/patterns/product-media-gallery";
import {
  toGalleryItemsFromImages,
  type ProductGalleryItem,
} from "@/lib/shopify/product-gallery-items";
import { CheckoutTrustStrip } from "@/components/patterns/checkout-trust-strip";
import { ProductShippingEstimateLazy } from "@/components/patterns/product-shipping-estimate-lazy";
import { chromeCopy } from "@/lib/i18n/chrome-copy";
import { backInStockCopy } from "@/lib/i18n/back-in-stock-copy";
import type { ShippingEstimateCopy } from "@/lib/i18n/shipping-estimate-copy";
import { formatPixHint } from "@/lib/shopify/format-pix-hint";
import { ProductStickyBuyBarLazy } from "@/components/patterns/product-sticky-buy-bar-lazy";
import { WishlistToggleButton } from "@/components/patterns/wishlist-toggle-button";
import type { AppLocale } from "@/constants/i18n";
import { trackViewItem } from "@/lib/analytics/ecommerce";
import type { ProductGalleryCopy } from "@/lib/i18n/product-gallery-copy";
import { resolveLowStockMessage } from "@/lib/i18n/pdp-copy";
import { formatDiscountPill } from "@/lib/shopify/compare-at-price";
import { formatInstallmentHint } from "@/lib/shopify/format-installment-hint";
import type { WishlistItem } from "@/lib/wishlist/types";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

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
  /** Prefers Storefront `media` (images + videos); falls back to `images` when empty. */
  mediaItems?: ProductGalleryItem[];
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
  /** CEP form copy when `buyBoxLocale === "pt"`. */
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

function optionGroups(variants: ProductPickerVariant[]): { name: string; values: string[] }[] {
  const groups = new Map<string, string[]>();
  for (const variant of variants) {
    for (const option of variant.options) {
      const values = groups.get(option.name) ?? [];
      if (!values.includes(option.value)) values.push(option.value);
      groups.set(option.name, values);
    }
  }
  return [...groups].map(([name, values]) => ({ name, values }));
}

function matchesAll(variant: ProductPickerVariant, selection: Record<string, string>): boolean {
  return variant.options.every((option) => selection[option.name] === option.value);
}

function selectionOf(variant: ProductPickerVariant | undefined): Record<string, string> {
  return Object.fromEntries((variant?.options ?? []).map((option) => [option.name, option.value]));
}

export function ProductVariantPicker({
  variants,
  images,
  mediaItems,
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

  const groups = useMemo(() => optionGroups(variants), [variants]);
  const showOptions = variants.length > 1 && groups.length > 0;
  const selected = variants.find((variant) => matchesAll(variant, selection)) ?? initial;
  const b2bPhone = whatsappB2bPhone?.trim() || null;
  const b2bEnabled = Boolean(b2bPhone);
  /** Volume ladder / B2B only when Admin discounts are live (`showVolumeDiscountBadges`). */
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
  /** The sticky bar hides action errors; bring the user back to the main buy box instead. */
  const scrollToBuyBox = useCallback(() => {
    primaryAtcRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);
  /** Buy now is the primary CTA when the action + copy are wired; otherwise Add to cart leads. */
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

  const galleryItems = useMemo(() => {
    const base = mediaItems && mediaItems.length > 0 ? mediaItems : toGalleryItemsFromImages(images);
    const out = [...base];
    for (const variant of variants) {
      if (
        variant.image &&
        !out.some((item) => item.kind === "image" && item.url === variant.image?.url)
      ) {
        out.push({
          kind: "image",
          id: `img-${variant.image.url}`,
          url: variant.image.url,
          alt: variant.image.alt,
          width: variant.image.width,
          height: variant.image.height,
        });
      }
    }
    return out;
  }, [mediaItems, images, variants]);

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
    const node = primaryAtcRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const sync = (entry: IntersectionObserverEntry) => {
      // Only after the primary ATC has scrolled above the viewport (not merely below the fold).
      setStickyVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) sync(entry);
      },
      { root: null, rootMargin: "0px", threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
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

  const trustLine = [shippingTrust, returnsTrust, warrantyTrust?.trim()]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(" · ");

  return (
    <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-2 lg:items-start lg:gap-10">
      <ProductMediaGallery
        items={galleryItems}
        activeImageUrl={activeImageUrl}
        onActiveImageUrlChange={setActiveImageUrl}
        thumbnailLabel={copy.thumbnailLabel}
        galleryCopy={galleryCopy}
      />

      {/* Mobile: price → options → CTA + guarantee note → shipping/specs links; offer/social extras stay below. `lg`: price → offer → options → buy. */}
      <div className="flex flex-col gap-4 lg:gap-6">
        {selected ? (
          <div className="order-1 flex items-start justify-between gap-3">
            <div aria-live="polite" className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="type-heading">{selected.priceLabel}</p>
                {badgeLabel ? (
                  <span
                    data-product-badge=""
                    className="inline-flex rounded-md bg-accent px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-accent-foreground"
                  >
                    {badgeLabel}
                  </span>
                ) : null}
                {selected.compareAtPriceLabel && selected.discountPercent != null ? (
                  <>
                    <s className="text-base text-muted-foreground">{selected.compareAtPriceLabel}</s>
                    <span
                      data-discount-pill=""
                      className="rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground"
                    >
                      {formatDiscountPill(selected.discountPercent)}
                    </span>
                  </>
                ) : null}
              </div>
              {installmentHint ? (
                <p className="text-sm font-medium text-foreground">{installmentHint}</p>
              ) : null}
              {pixHint ? (
                <p className="text-sm font-medium text-foreground">{pixHint}</p>
              ) : null}
              {paymentHint?.trim() ? (
                <p className="text-sm text-muted-foreground">{paymentHint.trim()}</p>
              ) : null}
              <p className="text-sm text-muted-foreground">{selected.availabilityLabel}</p>
              <LowStockBadge
                quantityAvailable={selected.quantityAvailable}
                message={resolveLowStockMessage(lowStockTemplate, selected.quantityAvailable ?? 0)}
              />
            </div>
            {wishlist ? (
              <WishlistToggleButton locale={wishlist.locale} item={wishlist.item} className="shrink-0" />
            ) : null}
          </div>
        ) : null}

        {buyBoxExtras ? <div className="order-5 lg:order-2">{buyBoxExtras}</div> : null}

        {showOptions
          ? groups.map((group) => (
              <div key={group.name} role="radiogroup" aria-label={group.name} className="order-2 space-y-3 lg:order-3">
                <p className="text-sm font-medium text-foreground">{group.name}</p>
                <div className="flex flex-wrap gap-2">
                  {group.values.map((value) => {
                    const checked = selection[group.name] === value;
                    const available = isValueAvailable(group.name, value);
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => choose(group.name, value)}
                        className={[
                          "touch-target-text cursor-pointer rounded-lg border text-sm font-medium transition",
                          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                          checked
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background text-foreground hover:border-foreground/40",
                          available ? "" : "line-through opacity-60",
                        ].join(" ")}
                      >
                        {value}
                        {available ? null : <span className="sr-only"> {copy.unavailableSuffix}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          : null}

        {cart && selected ? (
          <div className="order-3 flex flex-col gap-3 lg:order-4">
            {selected.available ? (
              <>
                {/* Volume ladder only when checkout discounts are live; otherwise B2C qty + CTAs. */}
                {volumePricingEnabled ? (
                  <div className="order-3 lg:order-1">
                    <PdpVolumeB2bSelector
                      locale={cart.locale}
                      quantity={quantity}
                      onQuantityChange={setQuantity}
                      pricing={pricing}
                      currencyCode={selected.currency}
                      b2bEnabled={b2bEnabled}
                      showDiscountBadges={showVolumeDiscountBadges}
                      estimatedTotalLabel={estimatedTotalLabel}
                    />
                  </div>
                ) : null}
                <div
                  ref={primaryAtcRef}
                  className={volumePricingEnabled ? "order-1 lg:order-2" : undefined}
                >
                  {volumePricingEnabled && pricing.isB2bLocked && b2bHref ? (
                    <B2bQuoteButton locale={cart.locale} href={b2bHref} />
                  ) : (
                    <div className="space-y-2">
                      {/* Main row: stepper + primary CTA (Buy now when available, else Add to cart). */}
                      <div className="grid grid-cols-[auto_1fr] items-start gap-2">
                        <QuantityStepper
                          value={quantity}
                          onChange={setQuantity}
                          labels={quantityLabels}
                          max={CART_MAX_QUANTITY}
                        />
                        {buyNowEnabled && cart.buyNowAction && cart.buyNowCopy ? (
                          <BuyNowButton
                            action={cart.buyNowAction}
                            variantId={selected.id}
                            available={selected.available}
                            locale={cart.locale}
                            copy={cart.buyNowCopy}
                            quantity={quantity}
                            variant="primary"
                            className="min-h-12 w-full"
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
                            buttonClassName="touch-target min-h-12 w-full"
                            item={addToCartItem}
                          />
                        )}
                      </div>
                      {/* Secondary: keep shopping (opens the cart drawer, same Server Action as before). */}
                      {buyNowEnabled ? (
                        <AddToCartButton
                          action={cart.action}
                          variantId={selected.id}
                          available={selected.available}
                          locale={cart.locale}
                          cartHref={cart.cartHref}
                          copy={cart.copy}
                          currency={selected.currency}
                          quantity={quantity}
                          variant="outline"
                          buttonClassName="touch-target min-h-12 w-full"
                          item={addToCartItem}
                        />
                      ) : null}
                    </div>
                  )}
                </div>
              </>
            ) : cart.backInStockAction ? (
              <div ref={primaryAtcRef}>
                <BackInStockForm
                  key={selected.id}
                  locale={cart.locale}
                  variantId={selected.id}
                  productHandle={selected.itemId}
                  copy={backInStockCopy(cart.locale)}
                  action={cart.backInStockAction}
                />
              </div>
            ) : (
              <div ref={primaryAtcRef}>
                <AddToCartButton
                  action={cart.action}
                  variantId={selected.id}
                  available={false}
                  locale={cart.locale}
                  cartHref={cart.cartHref}
                  copy={cart.copy}
                />
              </div>
            )}
            <div className="order-4 space-y-3">
              <CheckoutTrustStrip
                locale={cart.locale}
                paymentsLabel={chromeCopy(cart.locale).footerPaymentsLabel}
                secureNote={checkoutTrust}
              />
              {buyBoxTrustNearCta}
            </div>
          </div>
        ) : null}
        <div className="order-4 space-y-1.5 text-sm text-muted-foreground lg:order-5">
          {trustLine ? <p>{trustLine}</p> : null}
          {buyBoxLocale === "pt" && shippingEstimateCopy ? (
            <ProductShippingEstimateLazy
              locale="pt"
              subtotal={selected?.price ?? null}
              copy={shippingEstimateCopy}
            />
          ) : null}
          {refundPolicyHref && refundPolicyLink?.trim() ? (
            <p>
              <Link
                href={refundPolicyHref}
                className="font-medium text-foreground underline underline-offset-4 hover:no-underline"
              >
                {refundPolicyLink.trim()}
              </Link>
            </p>
          ) : null}
          {viewSpecsLabel || viewSizeGuideLabel ? (
            <p className="flex flex-wrap gap-2">
              {viewSpecsLabel ? (
                <a
                  href="#product-specs"
                  className="inline-flex min-h-11 items-center rounded-md border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {viewSpecsLabel}
                </a>
              ) : null}
              {viewSizeGuideLabel ? (
                <a
                  href="#product-size-guide"
                  className="inline-flex min-h-11 items-center rounded-md border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {viewSizeGuideLabel}
                </a>
              ) : null}
            </p>
          ) : null}
        </div>
      </div>

      {cart && selected ? (
        <>
          {/* Marker: lets globals.css reserve footer space below lg while the sticky bar can appear. */}
          <span hidden data-product-sticky-bar="" />
          <ProductStickyBuyBarLazy
            title={selected.itemName}
            priceLabel={stickyPriceLabel}
            discountBadge={stickyDiscountBadge}
            thumbnailUrl={selected.image?.url ?? images[0]?.url ?? null}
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
