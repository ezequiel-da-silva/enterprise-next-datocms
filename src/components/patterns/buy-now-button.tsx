"use client";

import { Button } from "@/components/atoms/button";
import type { BuyNowActionState } from "@/core/entities/cart";
import { trackBeginCheckout } from "@/lib/analytics/ecommerce";
import { assignCheckoutWithGaLinker } from "@/lib/analytics/ga4-linker";
import { useActionState, useEffect, useRef } from "react";

export type BuyNowCopy = {
  buyNow: string;
  buying: string;
  soldOut: string;
};

export type BuyNowAction = (prev: BuyNowActionState, formData: FormData) => Promise<BuyNowActionState>;

type BuyNowButtonProps = {
  action: BuyNowAction;
  variantId: string;
  available: boolean;
  locale: string;
  copy: BuyNowCopy;
  /** Units for the ephemeral checkout (1..99). Defaults to 1. */
  quantity?: number;
  /** Extra classes for the button (full width by default). */
  className?: string;
  /** Visual weight: `primary` (default, main PDP CTA) or `outline`. */
  variant?: "primary" | "outline";
  /** Called when the action fails (e.g. the sticky bar hides the message and scrolls to the buy box). */
  onError?: (message: string) => void;
};

const INITIAL_STATE: BuyNowActionState = { status: "idle" };

export function BuyNowButton({
  action,
  variantId,
  available,
  locale,
  copy,
  quantity = 1,
  className = "w-full",
  variant = "primary",
  onError,
}: BuyNowButtonProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);
  const redirectedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (state.status === "error") onError?.(state.message);
    if (state.status !== "success") return;
    const key = state.checkoutUrl;
    if (redirectedKeyRef.current === key) return;
    redirectedKeyRef.current = key;
    trackBeginCheckout({
      currency: state.currency,
      value: state.value,
      items: state.items,
    });
    assignCheckoutWithGaLinker(state.checkoutUrl);
  }, [state, onError]);

  return (
    <form action={formAction} data-buy-now="" className="w-full">
      <input type="hidden" name="variantId" value={variantId} />
      <input type="hidden" name="quantity" value={quantity} />
      <input type="hidden" name="locale" value={locale} />
      <Button
        type="submit"
        variant={variant}
        className={`touch-target ${className}`}
        disabled={!available || pending}
      >
        {!available ? copy.soldOut : pending ? copy.buying : copy.buyNow}
      </Button>
      {state.status === "error" ? (
        <p role="status" className="mt-2 min-h-5 text-sm text-destructive">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
