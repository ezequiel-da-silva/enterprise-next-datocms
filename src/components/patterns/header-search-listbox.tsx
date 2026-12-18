import { HighlightedText } from "@/components/atoms/highlighted-text";
import type { AppLocale } from "@/constants/i18n";
import { resolveProductImageAlt } from "@/lib/a11y/product-image-alt";
import { cn } from "@/lib/cn";
import type { SearchHit } from "@/lib/datocms/search-hit";
import type { SearchPanelOption } from "@/lib/datocms/search-panel-options";
import { catalogBadgeLabel } from "@/lib/i18n/pdp-copy";
import { formatDiscountPill, resolveCompareAtDeal } from "@/lib/shopify/compare-at-price";
import { formatStorefrontMoney } from "@/lib/shopify/format-money";
import Image from "next/image";
import Link from "next/link";

type PanelCopy = {
  listbox: string;
  products: string;
  pagesAndArticles: string;
  popular: string;
  viewAll: string;
  browseAll: string;
  loading: string;
  hint: string;
  error: string;
  noResults: string;
  soldOut: string;
  kind: Record<string, string>;
};

const COPY: Record<AppLocale, PanelCopy> = {
  en: {
    listbox: "Search suggestions",
    products: "Products",
    pagesAndArticles: "Pages & articles",
    popular: "Popular right now",
    viewAll: "View all results",
    browseAll: "Browse all products",
    loading: "Searching…",
    hint: "Type at least 2 letters to search",
    error: "Search unavailable",
    noResults: "No results for “{query}”.",
    soldOut: "Sold out",
    kind: { page: "Page", post: "Article", author: "Author", collection: "Collection", product: "Product" },
  },
  pt: {
    listbox: "Sugestões de busca",
    products: "Produtos",
    pagesAndArticles: "Páginas e artigos",
    popular: "Mais vendidos agora",
    viewAll: "Ver todos os resultados",
    browseAll: "Ver todos os produtos",
    loading: "Buscando…",
    hint: "Digite ao menos 2 letras para buscar",
    error: "Busca indisponível",
    noResults: "Nenhum resultado para “{query}”.",
    soldOut: "Esgotado",
    kind: { page: "Página", post: "Artigo", author: "Autor", collection: "Coleção", product: "Produto" },
  },
  es: {
    listbox: "Sugerencias de búsqueda",
    products: "Productos",
    pagesAndArticles: "Páginas y artículos",
    popular: "Lo más vendido ahora",
    viewAll: "Ver todos los resultados",
    browseAll: "Ver todos los productos",
    loading: "Buscando…",
    hint: "Escribe al menos 2 letras para buscar",
    error: "Búsqueda no disponible",
    noResults: "Ningún resultado para “{query}”.",
    soldOut: "Agotado",
    kind: { page: "Página", post: "Artículo", author: "Autor", collection: "Colección", product: "Producto" },
  },
};

/** `idle` = empty query showing popular products; `ready` = results (or zero-result recovery). */
export type HeaderSearchPanelState = "hint" | "idle" | "loading" | "error" | "ready";

type HeaderSearchPanelBodyProps = {
  locale: AppLocale;
  state: HeaderSearchPanelState;
  query: string;
  listboxId: string;
  optionIdPrefix: string;
  options: SearchPanelOption[];
  activeIndex: number;
  hasHits: boolean;
  onActivate: (index: number) => void;
  onNavigate: () => void;
  /** Fired on pointer/keyboard activation of an option link (analytics). */
  onSelectOption?: (option: SearchPanelOption, index: number) => void;
};

const OPTION_BASE =
  "block rounded-md px-2 py-2 text-sm text-foreground no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground data-[active=true]:bg-accent data-[active=true]:text-accent-foreground data-[active=true]:ring-2 data-[active=true]:ring-ring";

const GROUP_HEADING =
  "px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground";

function ProductOptionContent({
  locale,
  hit,
  highlight,
}: {
  locale: AppLocale;
  hit: SearchHit;
  highlight: string;
}) {
  const product = hit.product;
  if (!product) return <span>{hit.title}</span>;
  const price = product.priceRange.minVariantPrice;
  const deal = resolveCompareAtDeal(locale, price, product.compareAtPrice);
  const badgeLabel = catalogBadgeLabel(locale, product.badge);
  const image = product.featuredImage;
  return (
    <span className="flex items-center gap-3">
      <span className="relative block size-12 shrink-0 overflow-hidden rounded-md bg-muted">
        {image?.url ? (
          <Image
            src={image.url}
            alt={resolveProductImageAlt(image.altText, product.title)}
            width={48}
            height={48}
            sizes="48px"
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : null}
      </span>
      <span className="min-w-0 flex-1">
        {badgeLabel ? (
          <span className="mb-0.5 inline-block rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-foreground">
            {badgeLabel}
          </span>
        ) : null}
        <span className="line-clamp-2 block break-words font-medium">
          <HighlightedText text={product.title} query={highlight} />
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm">
          <span className="font-mono font-semibold tabular-nums">
            {formatStorefrontMoney(locale, price.amount, price.currencyCode)}
          </span>
          {deal ? (
            <>
              <s className="font-mono tabular-nums text-muted-foreground">{deal.compareAtPriceLabel}</s>
              <span className="rounded-md bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground">
                {formatDiscountPill(deal.discountPercent)}
              </span>
            </>
          ) : null}
          {!product.availableForSale ? (
            <span className="text-muted-foreground">{COPY[locale].soldOut}</span>
          ) : null}
        </span>
      </span>
    </span>
  );
}

/**
 * Body of the header search popup. Messages (hint / loading / error / empty) live outside the
 * `listbox`; only `option` elements (grouped) sit inside it, per the WAI-ARIA combobox pattern.
 */
export function HeaderSearchPanelBody({
  locale,
  state,
  query,
  listboxId,
  optionIdPrefix,
  options,
  activeIndex,
  hasHits,
  onActivate,
  onNavigate,
  onSelectOption,
}: HeaderSearchPanelBodyProps) {
  const copy = COPY[locale];
  // Zero-result recovery / idle products are not matches of the query: no highlight there.
  const highlight = state === "ready" && hasHits ? query : "";

  if (state === "hint") {
    return <p className="text-sm text-muted-foreground">{copy.hint}</p>;
  }

  if (state === "loading") {
    return (
      <div role="status" aria-busy="true" data-ui-section="HeaderSearchSkeleton">
        <span className="sr-only">{copy.loading}</span>
        <div aria-hidden className="space-y-3">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-3">
              <span className="block size-12 shrink-0 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
              <span className="flex-1 space-y-2">
                <span className="block h-3 w-3/4 animate-pulse rounded bg-muted motion-reduce:animate-none" />
                <span className="block h-3 w-1/3 animate-pulse rounded bg-muted motion-reduce:animate-none" />
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (state === "error") {
    return (
      <p className="text-sm" role="status">
        {copy.error}
      </p>
    );
  }

  const indexed = options.map((option, index) => ({ option, index }));
  const products = indexed.filter(({ option }) => option.kind === "product");
  const content = indexed.filter(({ option }) => option.kind === "content");
  const seeAll = indexed.filter(({ option }) => option.kind === "see-all");
  const recovery = indexed.filter(({ option }) => option.kind === "recovery-product");
  const browse = indexed.filter(({ option }) => option.kind === "browse");

  function renderOption({ option, index }: { option: SearchPanelOption; index: number }) {
    const active = index === activeIndex;
    const common = {
      id: `${optionIdPrefix}-${index}`,
      role: "option" as const,
      "aria-selected": active,
      "data-active": active ? "true" : undefined,
      tabIndex: -1,
      href: option.href,
      onClick: () => {
        onSelectOption?.(option, index);
        onNavigate();
      },
      onMouseMove: () => {
        if (!active) onActivate(index);
      },
    };

    if ((option.kind === "product" || option.kind === "recovery-product") && option.hit) {
      return (
        <Link key={common.id} {...common} className={OPTION_BASE}>
          <ProductOptionContent locale={locale} hit={option.hit} highlight={highlight} />
        </Link>
      );
    }

    if (option.kind === "content" && option.hit) {
      return (
        <Link key={common.id} {...common} className={cn(OPTION_BASE, "flex flex-wrap items-baseline gap-2")}>
          <span className="min-w-0 break-words font-medium">
            <HighlightedText text={option.hit.title} query={highlight} />
          </span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            {copy.kind[option.hit.kind] ?? option.hit.kind}
          </span>
        </Link>
      );
    }

    return (
      <Link
        key={common.id}
        {...common}
        className={cn(OPTION_BASE, "font-medium text-foreground underline underline-offset-4")}
      >
        {option.kind === "see-all" ? copy.viewAll : copy.browseAll}
      </Link>
    );
  }

  function renderGroup(label: string, items: typeof indexed) {
    if (items.length === 0) return null;
    return (
      <div role="group" aria-label={label} className="space-y-1">
        <p aria-hidden className={GROUP_HEADING}>
          {label}
        </p>
        {items.map(renderOption)}
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-3">
      {state === "ready" && !hasHits ? (
        <p className="break-words text-sm" role="status">
          {copy.noResults.replaceAll("{query}", query)}
        </p>
      ) : null}
      {options.length > 0 ? (
        <div id={listboxId} role="listbox" aria-label={copy.listbox} className="space-y-3">
          {renderGroup(copy.products, products)}
          {renderGroup(copy.pagesAndArticles, content)}
          {renderGroup(copy.popular, recovery)}
          {seeAll.length > 0 || browse.length > 0 ? (
            <div
              role="group"
              aria-label={seeAll.length > 0 ? copy.viewAll : copy.browseAll}
              className="border-t border-border pt-2"
            >
              {[...seeAll, ...browse].map(renderOption)}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
