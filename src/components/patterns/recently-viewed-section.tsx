"use client";

import { CatalogProductCard } from "@/components/patterns/catalog-product-card";
import { CatalogProductRow } from "@/components/patterns/catalog-product-row";
import type { AppLocale } from "@/constants/i18n";
import type { StorefrontCollectionProduct } from "@/infra/shopify/storefront";
import {
  getRecentlyViewedServerSnapshot,
  getRecentlyViewedSnapshot,
  subscribeRecentlyViewed,
} from "@/lib/shopify/recently-viewed";
import { mergeShowcase } from "@/lib/storefront/related-products";
import { useEffect, useState, useSyncExternalStore } from "react";

/** Below `sm`: peek carousel (about two cards in view, the next one cut off); `sm`+: normal grid. */
const SHOWCASE_GRID_CLASS =
  "m-0 grid list-none auto-cols-[46%] grid-flow-col snap-x snap-mandatory gap-3 overflow-x-auto p-0 pb-2 [scrollbar-width:none] sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-3 sm:overflow-visible sm:pb-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden";

const CARD_SIZES = "(max-width: 767px) calc(50vw - 1.5rem), (max-width: 1023px) 33vw, 240px";

type RecentlyViewedSectionProps = {
  locale: AppLocale;
  title: string;
  /** Current PDP handle — omitted from the grid. */
  excludeHandle?: string | null;
  className?: string;
  /**
   * `drawer`: compact cross-sell rows (empty cart drawer).
   * `grid`: responsive multi-column catalog cards (PDP / cart page).
   */
  layout?: "grid" | "drawer";
  /** Close cart drawer when following a product link (drawer layout). */
  onProductNavigate?: () => void;
  /**
   * Server-fetched related products (grid layout). Merged after the recently viewed ones
   * into a single list (up to 4 cards); `relatedTitle` is the heading when nothing was viewed.
   */
  relatedProducts?: StorefrontCollectionProduct[];
  relatedTitle?: string;
};

type FetchState = {
  key: string;
  products: StorefrontCollectionProduct[];
};

export function RecentlyViewedSection({
  locale,
  title,
  excludeHandle = null,
  className,
  layout = "grid",
  onProductNavigate,
  relatedProducts,
  relatedTitle,
}: RecentlyViewedSectionProps) {
  const handles = useSyncExternalStore(
    subscribeRecentlyViewed,
    getRecentlyViewedSnapshot,
    getRecentlyViewedServerSnapshot,
  );
  const filtered = handles.filter((handle) => handle !== excludeHandle).slice(0, 8);
  const handlesKey = filtered.join(",");
  const [fetched, setFetched] = useState<FetchState | null>(null);

  useEffect(() => {
    if (!handlesKey) return;

    let cancelled = false;
    const params = new URLSearchParams({
      locale,
      handles: handlesKey,
    });

    void fetch(`/api/catalog/by-handles?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) return [] as StorefrontCollectionProduct[];
        const json = (await res.json()) as { products?: StorefrontCollectionProduct[] };
        return Array.isArray(json.products) ? json.products : [];
      })
      .then((products) => {
        if (!cancelled) setFetched({ key: handlesKey, products });
      })
      .catch(() => {
        if (!cancelled) setFetched({ key: handlesKey, products: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [handlesKey, locale]);

  const viewed = !handlesKey ? [] : fetched?.key === handlesKey ? fetched.products : null;
  // Still loading the viewed products: related items can already show. Grid layout renders ONE
  // merged list (viewed first, then related up to 4 cards) under a single heading.
  const merged =
    layout === "grid" && relatedProducts
      ? mergeShowcase(viewed ?? [], relatedProducts, excludeHandle)
      : null;
  const products = merged ?? viewed ?? [];
  if (products.length === 0) return null;
  const hasViewed = (viewed ?? []).some((p) => p.handle !== excludeHandle);
  const heading = merged && !hasViewed ? (relatedTitle ?? title) : title;

  const renderGrid = (items: StorefrontCollectionProduct[]) => (
    <ul className={SHOWCASE_GRID_CLASS}>
      {items.map((product) => (
        <li key={product.handle} className="min-w-0 snap-start">
          <CatalogProductCard locale={locale} product={product} sizes={CARD_SIZES} />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      data-ui-section="RecentlyViewed"
      data-testid="pdp-showcase"
      className={className ?? "space-y-4"}
      aria-label={heading}
    >
      <h2 className="text-base font-semibold text-foreground">{heading}</h2>
      {layout === "drawer" ? (
        <ul className="m-0 divide-y divide-border p-0">
          {products.map((product) => (
            <li key={product.handle} className="min-w-0 list-none">
              <CatalogProductRow locale={locale} product={product} onNavigate={onProductNavigate} />
            </li>
          ))}
        </ul>
      ) : (
        renderGrid(products)
      )}
    </section>
  );
}