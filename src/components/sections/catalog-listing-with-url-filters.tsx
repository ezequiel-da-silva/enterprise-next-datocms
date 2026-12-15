"use client";

import { CatalogFilters } from "@/components/patterns/catalog-filters";
import { ProductsSectionInteractive } from "@/components/sections/products-section-interactive";
import type { CatalogProductCardQuickAdd } from "@/components/patterns/catalog-product-card";
import type { AppLocale } from "@/constants/i18n";
import type { StorefrontCollectionProduct } from "@/infra/shopify/storefront";
import {
  catalogFacetsActive,
  filterAndSortCatalogProducts,
  parseCatalogSearchParams,
} from "@/lib/catalog/catalog-filters";
import type { CatalogFiltersCopy } from "@/lib/i18n/catalog-filters-copy";
import type { ProductsSectionCmsCopy } from "@/lib/i18n/products-section-copy";
import type { ProductsSectionOptions } from "@/lib/datocms/resolve-products-section";
import { applyProductLimit } from "@/lib/datocms/resolve-products-section";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

type CatalogListingWithUrlFiltersProps = {
  locale: AppLocale;
  pathname: string;
  catalog: readonly StorefrontCollectionProduct[];
  copy: CatalogFiltersCopy;
  cmsCopy: ProductsSectionCmsCopy;
  options: Pick<
    ProductsSectionOptions,
    "displayType" | "initialCount" | "loadMoreStep" | "loadMoreLabel" | "carousel" | "hasLimit" | "limit"
  >;
  catalogQuickAdd?: CatalogProductCardQuickAdd | null;
};

/**
 * Client boundary for filterable CMS PLPs (loja/shop/tienda): reads `?sort=` / facets
 * from the URL so the RSC page shell can stay ISR without `await searchParams`.
 */
export function CatalogListingWithUrlFilters({
  locale,
  pathname,
  catalog,
  copy,
  cmsCopy,
  options,
  catalogQuickAdd = null,
}: CatalogListingWithUrlFiltersProps) {
  const searchParams = useSearchParams();
  const filters = useMemo(() => {
    const record: Record<string, string | string[] | undefined> = {};
    searchParams.forEach((value, key) => {
      const existing = record[key];
      if (existing === undefined) {
        record[key] = value;
        return;
      }
      if (Array.isArray(existing)) {
        existing.push(value);
        return;
      }
      record[key] = [existing, value];
    });
    return parseCatalogSearchParams(record);
  }, [searchParams]);

  const filtered = filterAndSortCatalogProducts(catalog, filters);
  const dataset = applyProductLimit(
    filtered,
    options.hasLimit,
    options.limit,
    options.displayType,
  );
  const emptyCopy: ProductsSectionCmsCopy =
    catalogFacetsActive(filters) && dataset.length === 0
      ? { ...cmsCopy, empty: copy.filtersEmpty }
      : cmsCopy;

  return (
    <CatalogFilters
      locale={locale}
      pathname={pathname}
      filters={filters}
      catalog={catalog}
      resultCount={dataset.length}
      copy={copy}
    >
      <ProductsSectionInteractive
        locale={locale}
        products={dataset}
        displayType={options.displayType}
        initialCount={options.initialCount}
        loadMoreStep={options.loadMoreStep}
        loadMoreLabel={options.loadMoreLabel}
        carousel={options.carousel}
        cmsCopy={emptyCopy}
        featuredLayout={options.hasLimit}
        quickAdd={catalogQuickAdd}
      />
    </CatalogFilters>
  );
}