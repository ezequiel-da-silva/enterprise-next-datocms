"use client";

import type { AppLocale } from "@/constants/i18n";
import type { StorefrontCollectionProduct } from "@/infra/shopify/storefront";
import { productPagePath } from "@/lib/datocms/product-page-path";
import { snowboardEnumLabel } from "@/lib/i18n/pdp-copy";
import { formatDiscountPill, resolveCompareAtDeal } from "@/lib/shopify/compare-at-price";
import { formatStorefrontMoney } from "@/lib/shopify/format-money";
import Image from "next/image";
import Link from "next/link";

const VIEW_LABEL: Record<AppLocale, string> = {
  en: "View",
  pt: "Ver",
  es: "Ver",
};

const SOLD_OUT: Record<AppLocale, string> = {
  en: "Sold out",
  pt: "Esgotado",
  es: "Agotado",
};

type CatalogProductRowProps = {
  locale: AppLocale;
  product: StorefrontCollectionProduct;
  /** Close parent drawer / navigate cleanup. */
  onNavigate?: () => void;
  viewLabel?: string;
  /** PLP list: larger thumb + terrain/profile line. */
  density?: "compact" | "plp";
};

/**
 * Compact cross-sell row for narrow surfaces (empty cart drawer).
 * With `density="plp"`: larger thumb + specs for collection list view.
 */
export function CatalogProductRow({
  locale,
  product,
  onNavigate,
  viewLabel = VIEW_LABEL[locale],
  density = "compact",
}: CatalogProductRowProps) {
  const href = productPagePath(locale, product.handle);
  const price = product.priceRange.minVariantPrice;
  const deal = resolveCompareAtDeal(locale, price, product.compareAtPrice);
  const image = product.featuredImage;
  const soldOut = !product.availableForSale;
  const isPlp = density === "plp";
  const thumb = isPlp ? 96 : 64;
  const specs = [product.terrain, product.profile]
    .map((value, index) => {
      if (!value) return null;
      const group = index === 0 ? "terrain" : "profile";
      return snowboardEnumLabel(locale, group, value) ?? value;
    })
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      data-product-row={product.handle}
      className={
        isPlp
          ? "flex items-center gap-4 border-b border-border py-4 last:border-b-0"
          : "flex items-center gap-3 py-3"
      }
    >
      <Link
        href={href}
        onClick={onNavigate}
        className={
          isPlp
            ? "relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            : "relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        }
      >
        {image?.url ? (
          <Image
            src={image.url}
            alt={image.altText?.trim() || product.title}
            width={thumb}
            height={thumb}
            sizes={`${thumb}px`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className={isPlp ? "block size-24 bg-muted" : "block size-16 bg-muted"} aria-hidden />
        )}
      </Link>

      <div className="min-w-0 flex-1 space-y-1">
        <Link
          href={href}
          onClick={onNavigate}
          className="line-clamp-2 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {product.title}
        </Link>
        {isPlp && specs ? <p className="text-xs text-muted-foreground">{specs}</p> : null}
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
          <span className="font-semibold text-foreground">
            {formatStorefrontMoney(locale, price.amount, price.currencyCode)}
          </span>
          {deal ? (
            <>
              <s className="text-muted-foreground">{deal.compareAtPriceLabel}</s>
              <span className="rounded-md bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground">
                {formatDiscountPill(deal.discountPercent)}
              </span>
            </>
          ) : null}
          {soldOut ? <span className="text-muted-foreground">{SOLD_OUT[locale]}</span> : null}
        </p>
      </div>

      <Link
        href={href}
        onClick={onNavigate}
        className="shrink-0 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {viewLabel}
      </Link>
    </article>
  );
}
