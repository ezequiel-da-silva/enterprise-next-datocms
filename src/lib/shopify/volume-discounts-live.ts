/**
 * Honesty gate for PDP volume "% OFF" badges.
 * Set `SHOPIFY_VOLUME_DISCOUNTS_LIVE=1` only after `npm run shopify:volume-discount`
 * has created matching automatic discounts in Admin (see docs/SHOPIFY.md).
 */
export function areVolumeCheckoutDiscountsLive(
  env: Record<string, string | undefined> = process.env,
): boolean {
  const raw = env.SHOPIFY_VOLUME_DISCOUNTS_LIVE?.trim().toLowerCase();
  return raw === "1" || raw === "true" || raw === "yes";
}
