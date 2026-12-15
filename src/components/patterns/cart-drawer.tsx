"use client";

import { Button } from "@/components/atoms/button";
import { CartCheckoutLink } from "@/components/patterns/cart-checkout-link";
import { CartDrawerLineItem } from "@/components/patterns/cart-drawer-line-item";
import { useCartDrawer } from "@/components/patterns/cart-drawer-context";
import { CheckoutTrustStrip } from "@/components/patterns/checkout-trust-strip";
import { EmptyStateCollectionGrid } from "@/components/patterns/empty-state-collection-grid";
import { FreeShippingMeter } from "@/components/patterns/free-shipping-meter";
import { RecentlyViewedSection } from "@/components/patterns/recently-viewed-section";
import {
  computeCartGamification,
  deriveCartRewardTiers,
} from "@/core/use-cases/cart-gamification";
import { useModalDialog } from "@/lib/a11y/use-modal-dialog";
import { cartBeginCheckoutPayload } from "@/lib/analytics/cart-begin-checkout";
import { trackBeginCheckout } from "@/lib/analytics/ecommerce";
import { assignCheckoutWithGaLinker } from "@/lib/analytics/ga4-linker";
import { resolveFreeShippingRemaining, resolveItemCountLabel } from "@/lib/i18n/cart-copy";
import { chromeCopy } from "@/lib/i18n/chrome-copy";
import { computeFreeShippingProgress } from "@/lib/shopify/free-shipping-progress";
import { formatStorefrontMoney } from "@/lib/shopify/format-money";
import Link from "next/link";
import { useId, useRef, useTransition } from "react";
import { createPortal } from "react-dom";

export function CartDrawer() {
  const {
    open,
    cart,
    locale,
    copy,
    trustNote,
    freeShippingThreshold,
    marketCurrencyCode,
    shippingRate,
    cartHref,
    shopPath,
    suggestedCollections,
    freeGiftEnabled,
    prepareCheckoutUrl,
    lineActions,
    close,
    returnFocusRef,
    applyCartSnapshot,
  } = useCartDrawer();
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [checkoutPending, startCheckoutTransition] = useTransition();

  useModalDialog({
    open,
    panelRef,
    returnFocusRef,
    onClose: close,
  });

  if (!open || typeof document === "undefined") return null;

  const subtotal = cart?.subtotal;
  const checkoutUrl = cart?.checkoutUrl;
  const subtotalAmount = subtotal ? Number(subtotal.amount) : NaN;
  const currencyOk = Boolean(
    subtotal &&
      marketCurrencyCode &&
      subtotal.currencyCode.trim().toUpperCase() === marketCurrencyCode.trim().toUpperCase(),
  );
  const shippingProgress = computeFreeShippingProgress({
    subtotal: Number.isFinite(subtotalAmount) ? subtotalAmount : 0,
    threshold: freeShippingThreshold,
    currencyOk,
    shippingRate,
  });
  const progressLabel =
    shippingProgress.kind === "progress"
      ? shippingProgress.unlocked
        ? copy.freeShippingUnlocked
        : resolveFreeShippingRemaining(
            copy.freeShippingRemainingTemplate,
            formatStorefrontMoney(
              locale,
              shippingProgress.remaining.toFixed(2),
              subtotal?.currencyCode ?? marketCurrencyCode ?? "USD",
            ),
          )
      : null;
  const chrome = chromeCopy(locale);
  const secureNote = copy.checkoutNote;
  const itemCountLabel =
    cart && cart.totalQuantity > 0
      ? resolveItemCountLabel(copy.itemCountOne, copy.itemCountOther, cart.totalQuantity)
      : null;

  const paidLines = (cart?.lines ?? []).filter(
    (line) => !line.isFreeGift,
  );
  const paidSubtotal = paidLines.reduce((acc, line) => acc + (Number(line.total.amount) || 0), 0);
  const paidItemCount = paidLines.reduce((acc, line) => acc + line.quantity, 0);
  const rewardTiers = deriveCartRewardTiers({
    freeShippingThreshold,
    freeGiftEnabled,
  });
  const gamification = computeCartGamification(paidSubtotal, paidItemCount, rewardTiers);
  const gamificationCurrency = subtotal?.currencyCode ?? marketCurrencyCode ?? "BRL";
  /** Two-step reward bar only when both frete + brinde targets exist; else FreeShippingMeter alone. */
  const showGamifiedBar = Boolean(
    cart &&
      cart.lines.length > 0 &&
      rewardTiers.freeShipping != null &&
      rewardTiers.freeGift != null,
  );

  function handleLocalizedCheckout() {
    if (cart) {
      const payload = cartBeginCheckoutPayload(cart);
      if (payload) trackBeginCheckout(payload);
    }
    if (!prepareCheckoutUrl) {
      if (checkoutUrl) assignCheckoutWithGaLinker(checkoutUrl);
      return;
    }
    startCheckoutTransition(async () => {
      const freshUrl = await prepareCheckoutUrl(locale);
      const target = freshUrl ?? checkoutUrl;
      if (target) assignCheckoutWithGaLinker(target);
    });
  }

  return createPortal(
    <div className="fixed inset-0 z-[70]" role="presentation">
      <button
        type="button"
        className="absolute inset-0 cursor-pointer bg-foreground/40 backdrop-blur-sm"
        aria-label={copy.closeDrawer}
        onClick={close}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-ui-section="CartDrawer"
        className="absolute right-0 top-0 flex h-full w-[min(100%,24rem)] flex-col border-l border-border bg-background shadow-xl"
      >
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <h2 id={titleId} className="text-base font-semibold text-foreground">
              {copy.title}
            </h2>
            {itemCountLabel ? (
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {itemCountLabel}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            className="touch-target cursor-pointer rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            onClick={close}
          >
            <span className="sr-only">{copy.closeDrawer}</span>
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        {showGamifiedBar && rewardTiers.freeShipping != null && rewardTiers.freeGift != null ? (
          <div className="shrink-0 space-y-2 border-b border-border bg-muted/30 px-4 py-3">
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-foreground">
              <span>
                {gamification.nextMilestone
                  ? `Faltam ${formatStorefrontMoney(
                      locale,
                      gamification.nextMilestone.remaining.toFixed(2),
                      gamificationCurrency,
                    )} para ${
                      gamification.nextMilestone.kind === "freeShipping"
                        ? "Frete Grátis"
                        : "Brinde Exclusivo"
                    }`
                  : "Todas as recompensas desbloqueadas!"}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Progresso de recompensas do carrinho"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={gamification.progressPercent}
              className="h-2 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${gamification.progressPercent}%` }}
              />
            </div>
            <div className="grid grid-cols-2 text-[11px] text-muted-foreground">
              <span className={gamification.freeShippingUnlocked ? "font-semibold text-foreground" : ""}>
                {formatStorefrontMoney(
                  locale,
                  rewardTiers.freeShipping.toFixed(2),
                  gamificationCurrency,
                )}{" "}
                · Frete Grátis
              </span>
              <span
                className={`text-right ${gamification.freeGiftUnlocked ? "font-semibold text-foreground" : ""}`}
              >
                {formatStorefrontMoney(locale, rewardTiers.freeGift.toFixed(2), gamificationCurrency)} ·
                Brinde
              </span>
            </div>
            {gamification.showMultiPackageNotice ? (
              <p className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-muted-foreground">
                Para agilizar a entrega e evitar atrasos alfandegários, pedidos com múltiplos itens
                podem ser enviados em pacotes separados sem custo extra de frete.
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-4">
          {!cart || cart.lines.length === 0 ? (
            <div className="space-y-6">
              <div className="space-y-3">
                <p className="text-muted-foreground">{copy.empty}</p>
                <Button asChild variant="primary" className="w-full">
                  <Link href={shopPath} onClick={close}>
                    {copy.continueShopping}
                  </Link>
                </Button>
              </div>
              <RecentlyViewedSection
                locale={locale}
                title={copy.recentlyViewedTitle}
                layout="drawer"
                onProductNavigate={close}
              />
              <EmptyStateCollectionGrid
                collections={suggestedCollections}
                layout="drawer"
                onNavigate={close}
              />
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.lines.map((line) => (
                <CartDrawerLineItem
                  key={line.id}
                  line={line}
                  locale={locale}
                  copy={copy}
                  lineActions={lineActions}
                  isFreeGift={line.isFreeGift}
                  onApplySnapshot={applyCartSnapshot}
                  onNavigateProduct={close}
                />
              ))}
            </ul>
          )}
        </div>

        {cart && cart.lines.length > 0 ? (
          <footer className="shrink-0 space-y-3 border-t border-border px-4 py-4">
            <FreeShippingMeter
              progress={shippingProgress}
              progressLabel={progressLabel}
              simpleFreeLabel={copy.freeShippingUnlocked}
            />
            {subtotal ? (
              <p className="flex justify-between text-sm font-medium text-foreground">
                <span>{copy.subtotal}</span>
                <span className="font-mono tabular-nums">
                  {formatStorefrontMoney(locale, subtotal.amount, subtotal.currencyCode)}
                </span>
              </p>
            ) : null}
            {trustNote?.trim() ? <p className="text-xs text-muted-foreground">{trustNote.trim()}</p> : null}
            {checkoutUrl ? (
              prepareCheckoutUrl ? (
                <Button
                  type="button"
                  variant="primary"
                  className="touch-target min-h-12 w-full"
                  disabled={checkoutPending}
                  aria-busy={checkoutPending}
                  onClick={handleLocalizedCheckout}
                >
                  {checkoutPending ? copy.checkoutRedirecting : copy.checkout}
                </Button>
              ) : (
                <CartCheckoutLink
                  checkoutUrl={checkoutUrl}
                  label={copy.checkout}
                  cart={cart}
                  className="touch-target min-h-12 w-full"
                />
              )
            ) : (
              <Button type="button" variant="primary" className="touch-target min-h-12 w-full" disabled>
                {copy.checkoutUnavailable}
              </Button>
            )}
            <CheckoutTrustStrip
              locale={locale}
              paymentsLabel={chrome.footerPaymentsLabel}
              secureNote={secureNote}
            />
            <Link
              href={cartHref}
              className="touch-target-text block text-center text-sm font-medium text-foreground underline underline-offset-4 hover:no-underline"
              onClick={close}
            >
              {copy.viewCart}
            </Link>
          </footer>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
