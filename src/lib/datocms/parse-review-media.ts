export type ReviewMediaItem = {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
};

type RawReviewMedia = {
  id?: string | null;
  url?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
};

/**
 * CDA `product_review.media` → serializable photo list. Drops entries without a URL, falls back
 * to 800×800 when Dato omits dimensions, and caps at 4 (the field validator) so a stale record
 * cannot flood the card.
 */
export function parseReviewMedia(
  raw: readonly (RawReviewMedia | null | undefined)[] | null | undefined,
  fallbackAlt: string,
): ReviewMediaItem[] {
  const items: ReviewMediaItem[] = [];
  for (const entry of raw ?? []) {
    const url = entry?.url?.trim();
    if (!entry || !url) continue;
    items.push({
      id: entry.id?.trim() || url,
      url,
      alt: entry.alt?.trim() || fallbackAlt,
      width: entry.width && entry.width > 0 ? entry.width : 800,
      height: entry.height && entry.height > 0 ? entry.height : 800,
    });
    if (items.length === 4) break;
  }
  return items;
}
