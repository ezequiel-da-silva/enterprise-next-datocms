"use client";

import { cartBeginCheckoutPayload } from "@/lib/analytics/cart-begin-checkout";
import { trackViewCart } from "@/lib/analytics/ecommerce";
import type { StorefrontCart } from "@/infra/shopify/cart";
import { useEffect } from "react";

type ViewCartTrackerProps = {
  cart: StorefrontCart | null;
};

/** Fires GA4 `view_cart` once per cart identity on the /cart page (no-op pre-consent). */
export function ViewCartTracker({ cart }: ViewCartTrackerProps) {
  const key = cart ? `${cart.id}:${cart.totalQuantity}` : "";

  useEffect(() => {
    if (!cart || cart.lines.length === 0) return;
    const payload = cartBeginCheckoutPayload(cart);
    if (!payload) return;
    trackViewCart(payload);
    // key is the cart identity for this mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- do not refire on array identity alone
  }, [key]);

  return null;
}