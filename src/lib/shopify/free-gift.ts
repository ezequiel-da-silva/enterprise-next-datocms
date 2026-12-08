/**
 * Automatic free-gift variant (Meta 2). Server-only — never pass the GID to Client Components.
 */
export function getFreeGiftVariantId(): string | null {
  const id = process.env.SHOPIFY_FREE_GIFT_VARIANT_ID?.trim();
  return id && id.startsWith("gid://shopify/ProductVariant/") ? id : null;
}

/** Client-safe flag: whether free-gift reconciliation is configured. */
export function isFreeGiftConfigured(): boolean {
  return getFreeGiftVariantId() !== null;
}
