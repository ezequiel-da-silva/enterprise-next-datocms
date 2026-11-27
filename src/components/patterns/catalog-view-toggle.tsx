import { catalogHref, type CatalogFilters } from "@/lib/catalog/catalog-filters";
import type { CatalogFiltersCopy } from "@/lib/i18n/catalog-filters-copy";
import Link from "next/link";

type CatalogViewToggleProps = {
  pathname: string;
  filters: CatalogFilters;
  copy: CatalogFiltersCopy;
};

const TOGGLE =
  "touch-target inline-flex min-w-11 items-center justify-center rounded-md px-2.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function CatalogViewToggle({ pathname, filters, copy }: CatalogViewToggleProps) {
  const gridHref = catalogHref(pathname, filters, { view: "grid" });
  const listHref = catalogHref(pathname, filters, { view: "list" });

  return (
    <div className="inline-flex rounded-lg border border-border p-0.5" role="group" aria-label={copy.viewModeLabel}>
      <Link
        href={gridHref}
        scroll={false}
        className={[
          TOGGLE,
          filters.view === "grid" ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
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
          filters.view === "list" ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
        ].join(" ")}
        aria-current={filters.view === "list" ? "true" : undefined}
      >
        {copy.viewList}
      </Link>
    </div>
  );
}
