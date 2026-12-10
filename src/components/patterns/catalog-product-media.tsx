"use client";

import { IconButton } from "@/components/atoms/icon-button";
import type { AppLocale } from "@/constants/i18n";
import type { StorefrontProductImage } from "@/infra/shopify/storefront";
import { cn } from "@/lib/cn";
import Image from "next/image";
import { useState, type MouseEvent } from "react";

type CatalogProductMediaProps = {
  locale: AppLocale;
  title: string;
  image: StorefrontProductImage | null;
  hoverImage: StorefrontProductImage | null;
  sizes: string;
  soldOut: boolean;
  /** Near-viewport cards (e.g. first Featured board) — avoid lazy 0×0 / CLS Issues. */
  eager?: boolean;
};

function viewBaseLabel(locale: AppLocale): string {
  if (locale === "pt") return "Ver base";
  if (locale === "es") return "Ver base";
  return "Show base";
}

function viewDeckLabel(locale: AppLocale): string {
  if (locale === "pt") return "Ver deck";
  if (locale === "es") return "Ver deck";
  return "Show deck";
}

function noImageLabel(locale: AppLocale): string {
  if (locale === "pt") return "Sem imagem";
  if (locale === "es") return "Sin imagen";
  return "No image";
}

/**
 * Studio-style product media: soft muted ground, contain (not crop), optional base/hover.
 * Fine pointers get CSS group-hover; coarse/touch get an explicit toggle.
 */
export function CatalogProductMedia({
  locale,
  title,
  image,
  hoverImage,
  sizes,
  soldOut,
  eager = false,
}: CatalogProductMediaProps) {
  const [showBase, setShowBase] = useState(false);
  const hasHover = Boolean(hoverImage?.url);
  const loading = eager ? ("eager" as const) : ("lazy" as const);

  function onToggle(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    setShowBase((open) => !open);
  }

  if (!image?.url) {
    return (
      <div
        className={cn(
          "relative flex aspect-[4/5] w-full shrink-0 flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-dashed border-border bg-muted/20",
          soldOut && "opacity-75",
        )}
      >
        {/* Keeps the card's image link named when the product has no featured image. */}
        <span className="sr-only">{title}</span>
        <svg
          className="size-8 text-muted-foreground/70"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="m21 15-4.5-4.5L7 20" />
        </svg>
        <span className="text-xs text-muted-foreground" aria-hidden>
          {noImageLabel(locale)}
        </span>
      </div>
    );
  }

  const width = image.width && image.width > 0 ? image.width : 600;
  const height = image.height && image.height > 0 ? image.height : 750;
  const hoverWidth =
    hoverImage?.width && hoverImage.width > 0 ? hoverImage.width : 600;
  const hoverHeight =
    hoverImage?.height && hoverImage.height > 0 ? hoverImage.height : 750;

  return (
    <div
      className={cn(
        "relative aspect-[4/5] w-full shrink-0 overflow-hidden rounded-xl bg-muted/30",
        soldOut && "opacity-75",
      )}
    >
      <Image
        src={image.url}
        alt={image.altText?.trim() || title}
        width={width}
        height={height}
        sizes={sizes}
        loading={loading}
        style={{ aspectRatio: `${width} / ${height}` }}
        className={cn(
          "h-full w-full object-contain p-3",
          hasHover &&
            "motion-safe:[@media(hover:hover)_and_(pointer:fine)]:transition-opacity motion-safe:[@media(hover:hover)_and_(pointer:fine)]:duration-300 motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-0",
          hasHover && showBase && "opacity-0",
        )}
      />
      {hoverImage?.url ? (
        <Image
          src={hoverImage.url}
          alt=""
          width={hoverWidth}
          height={hoverHeight}
          sizes={sizes}
          loading={loading}
          style={{ aspectRatio: `${hoverWidth} / ${hoverHeight}` }}
          aria-hidden
          className={cn(
            "absolute inset-0 h-full w-full object-contain p-3 opacity-0",
            "motion-safe:[@media(hover:hover)_and_(pointer:fine)]:transition-opacity motion-safe:[@media(hover:hover)_and_(pointer:fine)]:duration-300 motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100",
            showBase && "opacity-100",
          )}
        />
      ) : null}
      {hasHover ? (
        <IconButton
          type="button"
          className="absolute bottom-3 left-3 z-10 border-border/80 bg-background/95 shadow-sm [@media(hover:hover)_and_(pointer:fine)]:hidden"
          aria-label={showBase ? viewDeckLabel(locale) : viewBaseLabel(locale)}
          aria-pressed={showBase}
          onClick={onToggle}
        >
          <span className="text-[10px] font-semibold uppercase tracking-wide" aria-hidden>
            {showBase ? "Deck" : "Base"}
          </span>
        </IconButton>
      ) : null}
    </div>
  );
}
