import type { ShopifyProductStatus } from "@/core/entities/shopify-metafields";

/** ACTIVE (or unknown/missing) may appear in sitemap / llms / indexable metadata. */
export function isIndexableShopifyStatus(
  status: string | null | undefined,
): boolean {
  if (status == null || !String(status).trim()) return true;
  const normalized = String(status).trim().toUpperCase() as ShopifyProductStatus;
  return normalized !== "ARCHIVED" && normalized !== "DRAFT";
}
