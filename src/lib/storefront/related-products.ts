export type RelatedCandidate = { handle: string; availableForSale: boolean };

/** Max cards in the "recently viewed" / "you may also like" strip. */
export const SHOWCASE_SLOTS = 4;

/**
 * Related products for the PDP showcase: drops the current product, dedupes by handle and keeps
 * in-stock items first (stable within each group), capped at `limit`.
 */
export function pickRelatedProducts<T extends RelatedCandidate>(
  candidates: readonly T[],
  excludeHandle: string | null,
  limit = 8,
): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const candidate of candidates) {
    if (candidate.handle === excludeHandle || seen.has(candidate.handle)) continue;
    seen.add(candidate.handle);
    unique.push(candidate);
  }
  const inStock = unique.filter((c) => c.availableForSale);
  const soldOut = unique.filter((c) => !c.availableForSale);
  return [...inStock, ...soldOut].slice(0, limit);
}

/**
 * Fills the remaining showcase slots with related products that are not already in the
 * recently-viewed list (`slots` total, default 4).
 */
export function fillShowcase<T extends { handle: string }>(
  recent: readonly T[],
  related: readonly T[],
  excludeHandle: string | null,
  slots = SHOWCASE_SLOTS,
): { recent: T[]; fill: T[] } {
  const shownRecent = recent.filter((p) => p.handle !== excludeHandle).slice(0, slots);
  const taken = new Set(shownRecent.map((p) => p.handle));
  const fill = related
    .filter((p) => p.handle !== excludeHandle && !taken.has(p.handle))
    .slice(0, Math.max(0, slots - shownRecent.length));
  return { recent: shownRecent, fill };
}

/**
 * One merged showcase list: recently viewed first, then related products up to `slots` total,
 * deduped by handle and without the current product.
 */
export function mergeShowcase<T extends { handle: string }>(
  recent: readonly T[],
  related: readonly T[],
  excludeHandle: string | null,
  slots = SHOWCASE_SLOTS,
): T[] {
  const { recent: shownRecent, fill } = fillShowcase(recent, related, excludeHandle, slots);
  return [...shownRecent, ...fill];
}
