import type { Ga4Item } from "@/lib/analytics/ecommerce";

const DEFAULT_TITLE = "Default Title";

/**
 * Shared GA4 `item_variant` — option **values** joined by ` / ` (e.g. `Ice` / `Ice / 158`).
 * Never emits `Color: Ice` labels; omits Shopify's placeholder `Default Title`.
 */
export function formatGa4ItemVariant(
  selectedOptions?: { name: string; value: string }[] | null,
  fallbackTitle?: string | null,
): string | undefined {
  const options = selectedOptions ?? [];
  if (options.length > 0) {
    const values = options.map((option) => option.value.trim()).filter(Boolean);
    return values.length > 0 ? values.join(" / ") : undefined;
  }
  const trimmed = fallbackTitle?.trim();
  if (!trimmed || trimmed === DEFAULT_TITLE) return undefined;
  return trimmed;
}

/**
 * Prefer Shopify Storefront title so view_item / add_to_cart match view_cart / begin_checkout.
 * Falls back to CMS page title when Storefront title is missing.
 */
export function resolveGa4ItemName(
  shopifyTitle?: string | null,
  cmsTitle?: string | null,
): string {
  const shopify = shopifyTitle?.trim();
  if (shopify) return shopify;
  return cmsTitle?.trim() ?? "";
}

/** Builds a `Ga4Item` with consistent `item_id` / `item_name` / `item_variant`. */
export function toGa4Item(input: {
  itemId: string;
  itemName: string;
  price?: number;
  quantity?: number;
  selectedOptions?: { name: string; value: string }[] | null;
  variantTitle?: string | null;
}): Ga4Item {
  const item_variant = formatGa4ItemVariant(input.selectedOptions, input.variantTitle);
  return {
    item_id: input.itemId,
    item_name: input.itemName,
    ...(input.price !== undefined ? { price: input.price } : {}),
    ...(input.quantity !== undefined ? { quantity: input.quantity } : {}),
    ...(item_variant ? { item_variant } : {}),
  };
}