/**
 * Filters hidden, internal, or demo/test Shopify products out of site search results.
 * Parallels `skip-collection-handle.ts` for storefront catalog hygiene.
 */

const HIDDEN_PRODUCT_HANDLES = new Set(["the-hidden-snowboard"]);

const HIDDEN_PRODUCT_TAGS = new Set([
  "hidden",
  "test",
  "teste",
  "draft",
  "internal",
  "oculto",
  "seo-hidden",
  "hide-from-search",
  "noindex",
]);

export type SearchProductVisibilityInput = {
  handle?: unknown;
  tags?: unknown;
  seoHidden?: unknown;
};

function readSeoHiddenValue(seoHidden: unknown): string {
  if (typeof seoHidden === "string" || typeof seoHidden === "number" || typeof seoHidden === "boolean") {
    return String(seoHidden).trim().toLowerCase();
  }
  if (seoHidden && typeof seoHidden === "object" && "value" in seoHidden) {
    const val = (seoHidden as { value?: unknown }).value;
    if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
      return String(val).trim().toLowerCase();
    }
  }
  return "";
}

/** True when a Shopify product node should be excluded from predictive/catalog search. */
export function shouldHideSearchProduct(node: SearchProductVisibilityInput | null | undefined): boolean {
  if (!node) return false;

  if (typeof node.handle === "string") {
    const handle = node.handle.trim().toLowerCase();
    if (HIDDEN_PRODUCT_HANDLES.has(handle)) return true;
  }

  const seoHidden = readSeoHiddenValue(node.seoHidden);
  if (seoHidden === "1" || seoHidden === "true") return true;

  if (Array.isArray(node.tags)) {
    for (const rawTag of node.tags) {
      if (typeof rawTag !== "string") continue;
      if (HIDDEN_PRODUCT_TAGS.has(rawTag.trim().toLowerCase())) return true;
    }
  }

  return false;
}
