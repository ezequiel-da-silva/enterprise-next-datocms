import {
  CatalogProductCard,
  type CatalogProductCardQuickAdd,
} from "@/components/patterns/catalog-product-card";
import type { AppLocale } from "@/constants/i18n";
import { HighlightedText } from "@/components/atoms/highlighted-text";
import type { SearchHit, SearchRecovery } from "@/lib/datocms/search-hit";
import Link from "next/link";

const kindLabel: Record<AppLocale, Record<string, string>> = {
  en: { page: "Page", post: "Article", author: "Author", product: "Product", collection: "Collection" },
  pt: { page: "Página", post: "Artigo", author: "Autor", product: "Produto", collection: "Coleção" },
  es: { page: "Página", post: "Artículo", author: "Autor", product: "Producto", collection: "Colección" },
};

const SECTION_PRODUCTS: Record<AppLocale, string> = {
  en: "Products",
  pt: "Produtos",
  es: "Productos",
};

const SECTION_CONTENT: Record<AppLocale, string> = {
  en: "Pages & articles",
  pt: "Páginas e artigos",
  es: "Páginas y artículos",
};

const FALLBACK_ERROR: Record<AppLocale, string> = {
  en: "Search unavailable",
  pt: "Busca indisponível",
  es: "Búsqueda no disponible",
};

const FALLBACK_EMPTY: Record<AppLocale, string> = {
  en: "Type a term to search products, pages or articles.",
  pt: "Digite um termo para buscar produtos, páginas ou artigos.",
  es: "Escribe un término para buscar productos, páginas o artículos.",
};

const FALLBACK_NO_RESULTS: Record<AppLocale, string> = {
  en: "No results for “{query}”.",
  pt: "Nenhum resultado para “{query}”.",
  es: "Ningún resultado para “{query}”.",
};

const RECOVERY_HEADING: Record<AppLocale, string> = {
  en: "Popular right now",
  pt: "Mais vendidos agora",
  es: "Lo más vendido ahora",
};

const RECOVERY_BROWSE: Record<AppLocale, string> = {
  en: "Browse all products",
  pt: "Ver todos os produtos",
  es: "Ver todos los productos",
};

const CARD_SIZES = "(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 240px";

type SearchResultsProps = {
  query: string;
  hits: SearchHit[];
  locale: AppLocale;
  error?: string;
  emptyHint?: string;
  noResults?: string;
  quickAdd?: CatalogProductCardQuickAdd | null;
  /** Zero-result recovery (popular products + catalog link). */
  recovery?: SearchRecovery;
};

function interpolateQuery(template: string, query: string): string {
  return template.replaceAll("{query}", query);
}

export function SearchResults({
  query,
  hits,
  locale,
  error,
  emptyHint,
  noResults,
  quickAdd = null,
  recovery,
}: SearchResultsProps) {
  if (error) {
    return (
      <p className="type-body" role="status">
        {FALLBACK_ERROR[locale]}
      </p>
    );
  }

  if (!query.trim()) {
    return <p className="type-body">{emptyHint || FALLBACK_EMPTY[locale]}</p>;
  }

  if (hits.length === 0) {
    const popular = recovery?.products.filter((hit) => hit.product) ?? [];
    return (
      <div className="space-y-6">
        <p className="type-body" role="status">
          {interpolateQuery(noResults || FALLBACK_NO_RESULTS[locale], query)}
        </p>
        {recovery ? (
          <section
            aria-label={RECOVERY_HEADING[locale]}
            data-ui-section="SearchRecovery"
            className="space-y-3"
          >
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {RECOVERY_HEADING[locale]}
            </h2>
            {popular.length > 0 ? (
              <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-3">
                {popular.map((hit) =>
                  hit.product ? (
                    <li key={`${hit.kind}-${hit.id}`} className="min-w-0">
                      <CatalogProductCard
                        locale={locale}
                        product={hit.product}
                        sizes={CARD_SIZES}
                        quickAdd={quickAdd}
                      />
                    </li>
                  ) : null,
                )}
              </ul>
            ) : null}
            <p>
              <Link
                href={recovery.href}
                className="text-sm font-medium text-foreground underline underline-offset-4 hover:no-underline"
              >
                {RECOVERY_BROWSE[locale]}
              </Link>
            </p>
          </section>
        ) : null}
      </div>
    );
  }

  const labels = kindLabel[locale];
  const products = hits.filter((hit) => hit.kind === "product" && hit.product);
  const content = hits.filter((hit) => hit.kind !== "product" || !hit.product);

  return (
    <div className="space-y-8">
      {products.length > 0 ? (
        <section aria-label={SECTION_PRODUCTS[locale]} className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {SECTION_PRODUCTS[locale]}
          </h2>
          <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-3">
            {products.map((hit) =>
              hit.product ? (
                <li key={`${hit.kind}-${hit.id}`} className="min-w-0">
                  <CatalogProductCard
                    locale={locale}
                    product={hit.product}
                    sizes={CARD_SIZES}
                    quickAdd={quickAdd}
                  />
                </li>
              ) : null,
            )}
          </ul>
        </section>
      ) : null}

      {content.length > 0 ? (
        <section aria-label={SECTION_CONTENT[locale]} className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {SECTION_CONTENT[locale]}
          </h2>
          <ul className="m-0 list-none divide-y divide-border p-0">
            {content.map((hit) => (
              <li key={`${hit.kind}-${hit.id}-${hit.href}`} className="py-3">
                <div className="flex flex-wrap items-baseline gap-2">
                  <Link className="font-medium text-foreground hover:underline" href={hit.href}>
                    <HighlightedText text={hit.title} query={query} />
                  </Link>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    {labels[hit.kind] ?? hit.kind}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
