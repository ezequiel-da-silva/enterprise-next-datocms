"use client";

import { AddToCartButton } from "@/components/patterns/add-to-cart-button";
import { BackInStockForm } from "@/components/patterns/back-in-stock-form";
import { BuyNowButton } from "@/components/patterns/buy-now-button";
import { LowStockBadge } from "@/components/patterns/low-stock-badge";
import { QuantityStepper } from "@/components/molecules/quantity-stepper";
import {
  B2bQuoteButton,
  PdpVolumeB2bSelector,
} from "@/components/patterns/pdp-volume-b2b-selector";
import { CART_MAX_QUANTITY } from "@/core/entities/cart";
import type { VolumePricingResult } from "@/core/use-cases/volume-pricing";
import { CheckoutTrustStrip } from "@/components/patterns/checkout-trust-strip";
import { ProductShippingEstimateLazy } from "@/components/patterns/product-shipping-estimate-lazy";
import { chromeCopy } from "@/lib/i18n/chrome-copy";
import { backInStockCopy } from "@/lib/i18n/back-in-stock-copy";
import type { ShippingEstimateCopy } from "@/lib/i18n/shipping-estimate-copy";
import { WishlistToggleButton } from "@/components/patterns/wishlist-toggle-button";
import type { AppLocale } from "@/constants/i18n";
import { resolveLowStockMessage } from "@/lib/i18n/pdp-copy";
import { formatDiscountPill } from "@/lib/shopify/compare-at-price";
import {
  optionGroups,
} from "@/lib/shopify/product-variant-selection";
import Link from "next/link";
import type { ReactNode, RefObject } from "react";
import type {
  ProductPickerCart,
  ProductPickerCopy,
  ProductPickerVariant,
  ProductPickerWishlist,
} from "@/components/patterns/product-variant-picker";
import type { QuantityStepperLabels } from "@/components/molecules/quantity-stepper";

export type ProductBuyBoxProps = {
  variants: ProductPickerVariant[];
  selection: Record<string, string>;
  selected: ProductPickerVariant | undefined;
  onChoose: (name: string, value: string) => void;
  isValueAvailable: (name: string, value: string) => boolean;
  quantity: number;
  onQuantityChange: (next: number) => void;
  pricing: VolumePricingResult;
  volumePricingEnabled: boolean;
  b2bEnabled: boolean;
  b2bHref: string | null;
  buyNowEnabled: boolean;
  addToCartItem:
    | {
        item_id: string;
        item_name: string;
        price: number;
        quantity: number;
        item_variant?: string;
      }
    | undefined;
  primaryAtcRef: RefObject<HTMLDivElement | null>;
  copy: ProductPickerCopy;
  cart?: ProductPickerCart;
  wishlist?: ProductPickerWishlist;
  lowStockTemplate: string;
  badgeLabel?: string | null;
  shippingTrust?: string | null;
  returnsTrust?: string | null;
  warrantyTrust?: string | null;
  refundPolicyLink?: string | null;
  refundPolicyHref?: string | null;
  viewSpecsLabel?: string | null;
  viewSizeGuideLabel?: string | null;
  checkoutTrust: string;
  paymentHint?: string | null;
  buyBoxLocale?: AppLocale;
  installmentHint: string | null;
  pixHint: string | null;
  shippingEstimateCopy?: ShippingEstimateCopy | null;
  quantityLabels: QuantityStepperLabels;
  estimatedTotalLabel: string;
  showVolumeDiscountBadges?: boolean;
  buyBoxExtras?: ReactNode;
  buyBoxTrustNearCta?: ReactNode;
};

export function ProductBuyBox({
  variants,
  selection,
  selected,
  onChoose,
  isValueAvailable,
  quantity,
  onQuantityChange,
  pricing,
  volumePricingEnabled,
  b2bEnabled,
  b2bHref,
  buyNowEnabled,
  addToCartItem,
  primaryAtcRef,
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
  installmentHint,
  pixHint,
  shippingEstimateCopy = null,
  quantityLabels,
  estimatedTotalLabel,
  showVolumeDiscountBadges = false,
  buyBoxExtras = null,
  buyBoxTrustNearCta = null,
}: ProductBuyBoxProps) {
  const groups = optionGroups(variants);
  const showOptions = variants.length > 1 && groups.length > 0;
  const trustLine = [shippingTrust, returnsTrust, warrantyTrust?.trim()]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(" · ");

  return (
    <div className="flex flex-col gap-3 lg:gap-6">
      {selected ? (
        <div className="order-1 flex items-start justify-between gap-3">
          <div aria-live="polite" className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="type-heading font-mono tabular-nums">{selected.priceLabel}</p>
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
                  <s className="font-mono text-base tabular-nums text-muted-foreground">
                    {selected.compareAtPriceLabel}
                  </s>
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
                      onClick={() => onChoose(group.name, value)}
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
              {volumePricingEnabled ? (
                <div className="order-3 lg:order-1">
                  <PdpVolumeB2bSelector
                    locale={cart.locale}
                    quantity={quantity}
                    onQuantityChange={onQuantityChange}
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
                    <div className="grid grid-cols-[auto_1fr] items-start gap-2">
                      <QuantityStepper
                        value={quantity}
                        onChange={onQuantityChange}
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
        {shippingEstimateCopy && buyBoxLocale ? (
          <ProductShippingEstimateLazy
            locale={buyBoxLocale}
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
  );
}