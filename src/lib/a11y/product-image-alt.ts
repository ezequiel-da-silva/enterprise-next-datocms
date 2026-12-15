/**
 * Prefer Shopify/CMS `altText` when non-empty; otherwise the product title
 * (sticky ATC, search autocomplete, cards).
 */
export function resolveProductImageAlt(
  altText: string | null | undefined,
  title: string,
): string {
  const fromCms = typeof altText === "string" ? altText.trim() : "";
  if (fromCms) return fromCms;
  return title.trim() || "";
}
