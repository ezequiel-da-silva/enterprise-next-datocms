"use client";

import { Button, type ButtonProps } from "@/components/atoms/button";
import type { AppLocale } from "@/constants/i18n";
import { cartBeginCheckoutPayload, type CartBeginCheckoutSource } from "@/lib/analytics/cart-begin-checkout";
import { trackBeginCheckout } from "@/lib/analytics/ecommerce";
import { assignCheckoutWithGaLinker } from "@/lib/analytics/ga4-linker";
import { useTransition } from "react";

type CartCheckoutLinkProps = {
  checkoutUrl: string;
  label: string;
  cart: CartBeginCheckoutSource;
  className?: string;
  variant?: ButtonProps["variant"];
  /** When set, syncs `@inContext(country, language)` before navigating (cart page + drawer fallback). */
  locale?: AppLocale;
  prepareCheckoutUrl?: (locale: AppLocale) => Promise<string | null>;
  /** Localized pending label while `prepareCheckoutUrl` runs (never `"..."`). */
  pendingLabel?: string;
};

/** Checkout CTA that fires GA4 `begin_checkout` before navigating to Shopify. */
export function CartCheckoutLink({
  checkoutUrl,
  label,
  cart,
  className,
  variant = "primary",
  locale,
  prepareCheckoutUrl,
  pendingLabel,
}: CartCheckoutLinkProps) {
  const [pending, startTransition] = useTransition();
  const syncEnabled = Boolean(prepareCheckoutUrl && locale);

  function fireBeginCheckout() {
    const payload = cartBeginCheckoutPayload(cart);
    if (payload) trackBeginCheckout(payload);
  }

  if (!syncEnabled) {
    return (
      <Button asChild variant={variant} className={className}>
        <a
          href={checkoutUrl}
          rel="noopener noreferrer"
          onClick={() => {
            fireBeginCheckout();
          }}
        >
          {label}
        </a>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant={variant}
      className={className}
      disabled={pending}
      aria-busy={pending}
      onClick={() => {
        fireBeginCheckout();
        startTransition(async () => {
          const freshUrl = await prepareCheckoutUrl!(locale!);
          const target = freshUrl ?? checkoutUrl;
          if (target) assignCheckoutWithGaLinker(target);
        });
      }}
    >
      {pending ? (pendingLabel ?? label) : label}
    </Button>
  );
}
