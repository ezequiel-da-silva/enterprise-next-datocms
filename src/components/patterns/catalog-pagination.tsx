import { catalogHref, type CatalogFilters } from "@/lib/catalog/catalog-filters";
import {
  resolveCatalogPaginationStatus,
  type CatalogFiltersCopy,
} from "@/lib/i18n/catalog-filters-copy";
import Link from "next/link";

type CatalogPaginationProps = {
  pathname: string;
  filters: CatalogFilters;
  pageCount: number;
  copy: CatalogFiltersCopy;
};

const PAGE_LINK =
  "touch-target inline-flex min-w-11 items-center justify-center rounded-lg border border-border px-3 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40";

export function CatalogPagination({ pathname, filters, pageCount, copy }: CatalogPaginationProps) {
  if (pageCount <= 1) return null;

  const page = Math.min(Math.max(1, filters.page), pageCount);
  const status = resolveCatalogPaginationStatus(copy.paginationStatusTemplate, page, pageCount);
  const prevHref = page > 1 ? catalogHref(pathname, filters, { page: page - 1 }) : null;
  const nextHref = page < pageCount ? catalogHref(pathname, filters, { page: page + 1 }) : null;

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 pt-2" aria-label={copy.paginationNavLabel}>
      <p className="type-body m-0 text-sm text-muted-foreground" aria-live="polite">
        {status}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {prevHref ? (
          <Link href={prevHref} scroll={false} className={PAGE_LINK} rel="prev">
            {copy.paginationPrevious}
          </Link>
        ) : (
          <span className={PAGE_LINK} aria-disabled="true">
            {copy.paginationPrevious}
          </span>
        )}
        {nextHref ? (
          <Link href={nextHref} scroll={false} className={PAGE_LINK} rel="next">
            {copy.paginationNext}
          </Link>
        ) : (
          <span className={PAGE_LINK} aria-disabled="true">
            {copy.paginationNext}
          </span>
        )}
      </div>
    </nav>
  );
}
