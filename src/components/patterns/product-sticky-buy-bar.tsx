"use client";

import { Container } from "@/components/atoms/container";
import Image from "next/image";
import type { ReactNode } from "react";

type ProductStickyBuyBarProps = {
  title: string;
  /** Dynamic total for the chosen quantity (already formatted). */
  priceLabel: string;
  /** `-X% OFF` pill when a volume tier applies. */
  discountBadge?: string | null;
  /** Small product thumbnail, shown from `lg` (desktop bar). */
  thumbnailUrl?: string | null;
  /** Accessible name for the thumbnail (`altText` or product title). */
  thumbnailAlt?: string;
  visible: boolean;
  children: ReactNode;
};

/**
 * Fixed Buy now strip (Add to cart when Buy now is unavailable) while the primary buy control is off-screen
 * (above or below the fold — e.g. first paint on short mobile viewports).
 * Mobile: bottom bar (offset by the cookie banner and the safe area). Desktop (`lg+`): bar pinned
 * under the sticky header, with thumbnail. Under the cookie banner (`z-40`) and drawers (`z-50`) at `z-30`.
 */
export function ProductStickyBuyBar({
  title,
  priceLabel,
  discountBadge = null,
  thumbnailUrl = null,
  thumbnailAlt = "",
  visible,
  children,
}: ProductStickyBuyBarProps) {
  if (!visible) return null;

  return (
    <div
      data-ui-section="ProductStickyBuyBar"
      className="fixed inset-x-0 bottom-[length:var(--site-cookie-banner-height,0px)] z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:bottom-auto lg:top-16 lg:border-b lg:border-t-0 lg:pb-0 lg:z-40"
    >
      <Container size="lg" className="flex items-center gap-3 py-3 lg:gap-4 lg:py-2">
        {thumbnailUrl ? (
          <Image
            src={thumbnailUrl}
            alt={thumbnailAlt || title}
            width={48}
            height={48}
            sizes="48px"
            className="hidden size-12 shrink-0 rounded-md bg-muted/30 object-contain lg:block"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{title}</p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-mono tabular-nums">{priceLabel}</span>
            {discountBadge ? (
              <span className="rounded-md bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground">
                {discountBadge}
              </span>
            ) : null}
          </p>
        </div>
        <div className="shrink-0 [&_button]:min-h-12 [&_button]:touch-target [&_button]:w-auto [&_button]:whitespace-nowrap [&_form]:w-auto [&_form]:space-y-0 [&_p]:sr-only">
          {children}
        </div>
      </Container>
    </div>
  );
}
