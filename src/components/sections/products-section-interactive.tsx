"use client";

import { Button } from "@/components/atoms/button";
import {
  CatalogProductCard,
  type CatalogProductCardQuickAdd,
} from "@/components/patterns/catalog-product-card";
import { ViewItemListTracker } from "@/components/patterns/view-item-list-tracker";
import { ProductsSectionCarousel } from "@/components/sections/products-section-carousel";
import type { AppLocale } from "@/constants/i18n";
import type { StorefrontCollectionProduct } from "@/infra/shopify/storefront";
import type { CarouselSetting } from "@/lib/datocms/resolve-carousel-setting";
import type { ProductsDisplayType } from "@/lib/datocms/resolve-products-section";
import {
  productsSectionCopy,
  resolveProductsPageOf,
  type ProductsSectionCmsCopy,
} from "@/lib/i18n/products-section-copy";
import { useId, useState } from "react";

/** Two-up mobile / tablet; full card width on large. */
const CARD_SIZES = "(max-width: 767px) calc(50vw - 1.5rem), (max-width: 1023px) 50vw, 360px";
/** Featured mobile peek strip (~46% + next card); denser from `sm`. */
const FEATURED_CARD_SIZES =
  "(max-width: 639px) calc(50vw - 1.5rem), (max-width: 1023px) 50vw, 240px";
/** Below `sm`: CSS peek strip (touch swipe); `sm`+: multi-column grid. No visible scrollbar. */
const FEATURED_GRID_CLASS =
  "m-0 grid list-none auto-cols-[46%] grid-flow-col snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain p-0 pb-2 [scrollbar-width:none] sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:pb-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden";
const DEFAULT_GRID_CLASS =
  "m-0 grid list-none grid-cols-2 gap-4 p-0 md:grid-cols-2 lg:grid-cols-3";

type ProductsSectionInteractiveProps = {
  locale: AppLocale;
  products: StorefrontCollectionProduct[];
  displayType: ProductsDisplayType;
  initialCount: number;
  loadMoreStep: number;
  loadMoreLabel: string;
  carousel: CarouselSetting;
  /** CMS overlays for empty + pagination labels (resolved on the server). */
  cmsCopy: ProductsSectionCmsCopy;
  /** Featured / hasLimit listings: denser 4-column grid on large screens. */
  featuredLayout?: boolean;
  quickAdd?: CatalogProductCardQuickAdd | null;
};

export function ProductsSectionInteractive({
  locale,
  products,
  displayType,
  initialCount,
  loadMoreStep,
  loadMoreLabel,
  carousel,
  cmsCopy,
  featuredLayout = false,
  quickAdd = null,
}: ProductsSectionInteractiveProps) {
  const base = productsSectionCopy(locale);
  const copy = {
    ...base,
    empty: cmsCopy.empty,
    pageOfTemplate: cmsCopy.pageOfTemplate,
    page: (page: number, total: number) => resolveProductsPageOf(cmsCopy.pageOfTemplate, page, total),
  };
  const reactId = useId().replace(/:/g, "");
  const listId = `products-section-list-${reactId}`;
  const [page, setPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(initialCount);

  const pageCount = Math.max(1, Math.ceil(products.length / initialCount));
  const safePage = Math.min(page, pageCount);
  const pageProducts = products.slice((safePage - 1) * initialCount, safePage * initialCount);
  const visibleProducts =
    displayType === "pagination"
      ? pageProducts
      : displayType === "load_more"
        ? products.slice(0, visibleCount)
        : products;

  return (
    <div id={listId}>
      <ViewItemListTracker itemListId="shop" itemListName="Shop" products={products} />
      <p className="sr-only" aria-live="polite">
        {visibleProducts.length === 0
          ? copy.empty
          : displayType === "pagination"
            ? `${copy.results(products.length)}. ${copy.page(safePage, pageCount)}`
            : copy.results(visibleProducts.length)}
      </p>

      {visibleProducts.length === 0 ? (
        <p
          className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-sm text-muted-foreground sm:px-6 sm:py-10"
          aria-hidden
        >
          {copy.empty}
        </p>
      ) : displayType === "carousel" ? (
        <ProductsSectionCarousel
          products={visibleProducts}
          locale={locale}
          setting={carousel}
          quickAdd={quickAdd}
        />
      ) : (
        <>
          <ul className={featuredLayout ? FEATURED_GRID_CLASS : DEFAULT_GRID_CLASS}>
            {visibleProducts.map((product, index) => (
              <li key={product.handle} className="min-w-0 snap-start">

                <CatalogProductCard
                  locale={locale}
                  product={product}
                  sizes={featuredLayout ? FEATURED_CARD_SIZES : CARD_SIZES}
                  quickAdd={quickAdd}
                  itemListId="shop"
                  itemListName="Shop"
                  eager={featuredLayout && index === 0}
                />
              </li>
            ))}
          </ul>

          {displayType === "pagination" && pageCount > 1 ? (
            <nav className="mt-8 flex flex-wrap justify-center gap-2" aria-label={copy.pagination}>
              <Button
                type="button"
                variant="outline"
                className="touch-target rounded-lg"
                aria-label={copy.previousPage}
                disabled={safePage === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <span aria-hidden>←</span>
              </Button>
              {Array.from({ length: pageCount }, (_, index) => {
                const pageNumber = index + 1;
                return (
                  <Button
                    key={pageNumber}
                    type="button"
                    variant={pageNumber === safePage ? "primary" : "outline"}
                    className="touch-target rounded-lg"
                    aria-label={copy.page(pageNumber, pageCount)}
                    aria-current={pageNumber === safePage ? "true" : undefined}
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </Button>
                );
              })}
              <Button
                type="button"
                variant="outline"
                className="touch-target rounded-lg"
                aria-label={copy.nextPage}
                disabled={safePage === pageCount}
                onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
              >
                <span aria-hidden>→</span>
              </Button>
            </nav>
          ) : null}

          {displayType === "load_more" && visibleProducts.length < products.length ? (
            <div className="mt-8 flex justify-center">
              <Button
                type="button"
                variant="outline"
                className="touch-target-text"
                aria-controls={listId}
                onClick={() => setVisibleCount((current) => Math.min(products.length, current + loadMoreStep))}
              >
                {loadMoreLabel}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
