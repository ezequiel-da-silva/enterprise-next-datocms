import Link from "next/link";

/** Serializable facet row for RSC → client drawer (and desktop aside). */
export type CatalogFacetOption = {
  href: string;
  label: string;
  count: number;
  active: boolean;
};

export type CatalogStockOption = {
  href: string;
  label: string;
  active: boolean;
};

/** One collapsible facet section (terrain / profile / size / price). */
export type CatalogFacetGroup = {
  key: string;
  label: string;
  options: readonly CatalogFacetOption[];
};

type FacetCheckRowProps = {
  href: string;
  label: string;
  active: boolean;
  count?: number;
  onNavigate?: () => void;
};

function FacetCheckRow({ href, label, active, count, onNavigate }: FacetCheckRowProps) {
  return (
    <Link
      href={href}
      scroll={false}
      className="flex min-h-9 items-center gap-2.5 py-1 pl-0 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      aria-current={active ? "true" : undefined}
      onClick={onNavigate}
    >
      <span
        className={[
          "inline-flex size-4 shrink-0 items-center justify-center rounded-sm border-2",
          active
            ? "border-foreground bg-foreground text-background"
            : "border-foreground/50 bg-background",
        ].join(" ")}
        aria-hidden
      >
        {active ? (
          <svg className="size-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M2.5 6.5 4.5 8.5 9.5 3.5" />
          </svg>
        ) : null}
      </span>
      <span className="min-w-0">
        {label}
        {typeof count === "number" ? (
          <span className="text-muted-foreground">{` (${count})`}</span>
        ) : null}
      </span>
    </Link>
  );
}

type FacetStockSwitchProps = {
  href: string;
  label: string;
  active: boolean;
  onNavigate?: () => void;
};

/** Binary stock filter — switch chrome, same Link navigation as facets. */
function FacetStockSwitch({ href, label, active, onNavigate }: FacetStockSwitchProps) {
  return (
    <Link
      href={href}
      scroll={false}
      role="switch"
      aria-checked={active}
      className="flex min-h-10 items-center justify-between gap-3 py-1 pl-0 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      onClick={onNavigate}
    >
      <span className="min-w-0 font-medium">{label}</span>
      <span
        className={[
          "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors",
          active ? "border-foreground bg-foreground" : "border-border bg-muted",
        ].join(" ")}
        aria-hidden
      >
        <span
          className={[
            "absolute top-0.5 size-4 rounded-full bg-background shadow-sm transition-transform",
            active ? "translate-x-4" : "translate-x-0.5",
          ].join(" ")}
        />
      </span>
    </Link>
  );
}

type FacetPanelProps = {
  groups: readonly CatalogFacetGroup[];
  stock: CatalogStockOption;
  /** Called when a facet Link is activated (e.g. close mobile drawer — Peak-End). */
  onNavigate?: () => void;
};

export function FacetPanel({ groups, stock, onNavigate }: FacetPanelProps) {
  return (
    <div className="flex flex-col">
      {groups
        .filter((group) => group.options.length > 0)
        .map((group) => (
          <details
            key={group.key}
            open
            className="group border-b border-border py-3"
            data-facet-group={group.key}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 pl-0 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
              <span>{group.label}</span>
              <span
                className="inline-flex size-5 shrink-0 items-center justify-center text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              >
                <svg
                  className="size-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </summary>
            <div className="mt-2 flex flex-col gap-0.5 pl-0">
              {group.options.map((option) => (
                <FacetCheckRow
                  key={option.href + option.label}
                  href={option.href}
                  label={option.label}
                  count={option.count}
                  active={option.active}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </details>
        ))}

      <div className="py-3">
        <FacetStockSwitch
          href={stock.href}
          label={stock.label}
          active={stock.active}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
