import type { CartSnapshot, CartSnapshotLine } from "@/core/entities/cart";
import type { StorefrontCart, StorefrontCartLine } from "@/infra/shopify/cart";

export type ToCartSnapshotOptions = {
  /** When set, matching lines get `isFreeGift: true` (GID stays server-side for comparison only). */
  freeGiftVariantId?: string | null;
};

function mapLine(line: StorefrontCartLine, freeGiftVariantId: string | null): CartSnapshotLine {
  return {
    id: line.id,
    variantId: line.variantId,
    quantity: line.quantity,
    productTitle: line.productTitle,
    productHandle: line.productHandle,
    variantTitle:
      line.variantTitle && line.variantTitle !== "Default Title" ? line.variantTitle : null,
    unitPrice: { amount: line.unitPrice.amount, currencyCode: line.unitPrice.currencyCode },
    total: { amount: line.total.amount, currencyCode: line.total.currencyCode },
    image: line.image?.url
      ? { url: line.image.url, alt: line.image.altText?.trim() || line.productTitle }
      : null,
    isFreeGift: Boolean(freeGiftVariantId && line.variantId === freeGiftVariantId),
  };
}

/** Maps a Storefront cart into a client-safe snapshot for the quick-cart drawer. */
export function toCartSnapshot(cart: StorefrontCart, options?: ToCartSnapshotOptions): CartSnapshot {
  const freeGiftVariantId = options?.freeGiftVariantId?.trim() || null;
  return {
    id: cart.id,
    totalQuantity: cart.totalQuantity,
    checkoutUrl: cart.checkoutUrl,
    subtotal: cart.subtotal
      ? { amount: cart.subtotal.amount, currencyCode: cart.subtotal.currencyCode }
      : null,
    lines: cart.lines.map((line) => mapLine(line, freeGiftVariantId)),
  };
}
