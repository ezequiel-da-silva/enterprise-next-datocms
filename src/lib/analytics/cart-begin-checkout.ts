import type { EcommercePayload } from "@/lib/analytics/ecommerce";
import { toGa4Item } from "@/lib/analytics/ga4-item";

/** Minimal cart shape shared by `CartSnapshot` and `StorefrontCart` for GA4 begin_checkout. */
export type CartBeginCheckoutSource = {
  subtotal: { amount: string; currencyCode: string } | null;
  lines: Array<{
    productHandle: string;
    productTitle: string;
    unitPrice: { amount: string };
    quantity: number;
    variantTitle?: string | null;
  }>;
};

/**
 * Builds a GA4 `begin_checkout` / `view_cart` payload from a cart snapshot / Storefront cart.
 * Returns `null` when there is no subtotal (nothing useful to report).
 */
export function cartBeginCheckoutPayload(cart: CartBeginCheckoutSource): EcommercePayload | null {
  if (!cart.subtotal) return null;
  return {
    currency: cart.subtotal.currencyCode,
    value: Number(cart.subtotal.amount) || 0,
    items: cart.lines.map((line) =>
      toGa4Item({
        itemId: line.productHandle,
        itemName: line.productTitle,
        price: Number(line.unitPrice.amount) || 0,
        quantity: line.quantity,
        variantTitle: line.variantTitle,
      }),
    ),
  };
}
