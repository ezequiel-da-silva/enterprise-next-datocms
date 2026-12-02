import { trackSelectContent, trackSelectItem } from "@/lib/analytics/ecommerce";
import type { SearchPanelOption } from "@/lib/datocms/search-panel-options";

export const SEARCH_PREVIEW_LIST_ID = "search_preview";
export const SEARCH_PREVIEW_LIST_NAME = "Search preview";
export const SEARCH_POPULAR_LIST_ID = "search_popular";
export const SEARCH_POPULAR_LIST_NAME = "Search popular";

/**
 * GA4 click event for an option picked in the header search panel:
 * products → `select_item`; pages/collections/links → `select_content`.
 */
export function trackSearchPanelSelect(option: SearchPanelOption): void {
  if ((option.kind === "product" || option.kind === "recovery-product") && option.hit?.product) {
    const popular = option.kind === "recovery-product";
    const price = Number(option.hit.product.priceRange.minVariantPrice.amount) || 0;
    trackSelectItem({
      item_list_id: popular ? SEARCH_POPULAR_LIST_ID : SEARCH_PREVIEW_LIST_ID,
      item_list_name: popular ? SEARCH_POPULAR_LIST_NAME : SEARCH_PREVIEW_LIST_NAME,
      items: [
        {
          item_id: option.hit.product.handle,
          item_name: option.hit.product.title,
          price,
          quantity: 1,
        },
      ],
    });
    return;
  }

  trackSelectContent({
    content_type: option.hit ? `search_${option.hit.kind}` : `search_${option.kind.replace("-", "_")}`,
    content_id: option.hit?.id ?? option.kind,
    link_url: option.href,
  });
}
