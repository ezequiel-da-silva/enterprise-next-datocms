"use client";

import {
  CATALOG_SORT_VALUES,
  catalogHref,
  type CatalogFilters,
  type CatalogSort,
} from "@/lib/catalog/catalog-filters";
import type { CatalogFiltersCopy } from "@/lib/i18n/catalog-filters-copy";
import { useRouter } from "next/navigation";

type CatalogSortSelectProps = {
  pathname: string;
  filters: CatalogFilters;
  copy: CatalogFiltersCopy;
};

export function CatalogSortSelect({ pathname, filters, copy }: CatalogSortSelectProps) {
  const router = useRouter();
  const labels: Record<CatalogSort, string> = {
    relevance: copy.sortRelevance,
    price_asc: copy.sortPriceAsc,
    price_desc: copy.sortPriceDesc,
  };

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-initial">
      <label
        htmlFor="catalog-sort"
        className="hidden text-sm font-medium text-foreground sm:inline"
      >
        {copy.sortLabel}
      </label>
      <div className="relative min-w-0 flex-1 sm:flex-initial">
        <select
          id="catalog-sort"
          className="filter-select h-10 w-full cursor-pointer appearance-none rounded-lg border border-border bg-background py-0 pl-3 pr-9 text-sm leading-10 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-auto"
          value={filters.sort}
          aria-label={copy.sortLabel}
          onChange={(event) => {
            const sort = event.target.value as CatalogSort;
            if (!CATALOG_SORT_VALUES.includes(sort)) return;
            router.push(catalogHref(pathname, filters, { sort }), { scroll: false });
          }}
        >
          {CATALOG_SORT_VALUES.map((sort) => (
            <option key={sort} value={sort}>
              {labels[sort]}
            </option>
          ))}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        >
          <path d="m6 8 4 4 4-4" />
        </svg>
      </div>
    </div>
  );
}
