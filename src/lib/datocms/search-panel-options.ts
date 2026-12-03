import type { SearchHit, SearchRecovery } from "@/lib/datocms/search-hit";

export const PANEL_PRODUCT_LIMIT = 4;
/** 1 collection + 3 editorial hits (see `hybrid-search.ts`). */
export const PANEL_CONTENT_LIMIT = 4;

export type SearchPanelOptionKind = "product" | "content" | "see-all" | "recovery-product" | "browse";

export type SearchPanelOption = {
  kind: SearchPanelOptionKind;
  href: string;
  hit?: SearchHit;
};

type BuildOptionsInput = {
  hits: SearchHit[];
  recovery?: SearchRecovery;
  /** Full results page for the current query (shown only when there are hits). */
  seeAllHref: string;
};

/**
 * Flat, ordered list that drives combobox keyboard navigation:
 * products → content → "view all"; or, with zero hits, recovery products → catalog link.
 */
export function buildSearchPanelOptions({
  hits,
  recovery,
  seeAllHref,
}: BuildOptionsInput): SearchPanelOption[] {
  if (hits.length === 0) {
    if (!recovery) return [];
    const products = recovery.products
      .filter((hit) => hit.product)
      .map((hit): SearchPanelOption => ({ kind: "recovery-product", href: hit.href, hit }));
    return [...products, { kind: "browse", href: recovery.href }];
  }

  const products = hits
    .filter((hit) => hit.kind === "product" && hit.product)
    .slice(0, PANEL_PRODUCT_LIMIT)
    .map((hit): SearchPanelOption => ({ kind: "product", href: hit.href, hit }));
  const content = hits
    .filter((hit) => hit.kind !== "product" || !hit.product)
    .slice(0, PANEL_CONTENT_LIMIT)
    .map((hit): SearchPanelOption => ({ kind: "content", href: hit.href, hit }));

  return [...products, ...content, { kind: "see-all", href: seeAllHref }];
}

/** Next active index with wrap-around; `-1` means "no active option" (focus stays in the input). */
export function moveActiveIndex(current: number, delta: 1 | -1, count: number): number {
  if (count <= 0) return -1;
  if (current < 0) return delta === 1 ? 0 : count - 1;
  return (current + delta + count) % count;
}
