import { catalogHref, type CatalogFilters } from "@/lib/catalog/catalog-filters";
import type { CatalogFiltersCopy } from "@/lib/i18n/catalog-filters-copy";
import Link from "next/link";

type CatalogViewToggleProps = {
  pathname: string;
  filters: CatalogFilters;
  copy: CatalogFiltersCopy;
};

const TOGGLE =
  "inline-flex min-h-9 min-w-11 items-center justify-center rounded-md px-2.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function CatalogViewToggle({ pathname, filters, copy }: CatalogViewToggleProps) {
  const gridHref = catalogHref(pathname, filters, { view: "grid" });
  const listHref = catalogHref(pathname, filters, { view: "list" });

  return (
    <div
      className="hidden rounded-lg border border-border p-0.5 sm:inline-flex"
      role="group"
      aria-label={copy.viewModeLabel}
    >
      <Link
        href={gridHref}
        scroll={false}
        className={[
          TOGGLE,
          filters.view === "grid"
            ? "bg-muted text-foreground"
            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
        ].join(" ")}
        aria-current={filters.view === "grid" ? "true" : undefined}
      >
        {copy.viewGrid}
      </Link>
      <Link
        href={listHref}
        scroll={false}
        className={[
          TOGGLE,
          filters.view === "list"
            ? "bg-muted text-foreground"
            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
        ].join(" ")}
        aria-current={filters.view === "list" ? "true" : undefined}
      >
        {copy.viewList}
      </Link>
    </div>
  );
}
