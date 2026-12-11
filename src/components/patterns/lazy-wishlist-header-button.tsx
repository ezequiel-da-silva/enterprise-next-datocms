"use client";

import type { AppLocale } from "@/constants/i18n";
import dynamic from "next/dynamic";
import { useState } from "react";

const WishlistHeaderButton = dynamic(
  () => import("@/components/patterns/wishlist-header-button").then((mod) => mod.WishlistHeaderButton),
  { ssr: false, loading: () => null },
);

function wishlistOpenLabel(locale: AppLocale): string {
  if (locale === "pt") return "Lista de desejos";
  if (locale === "es") return "Lista de deseos";
  return "Wishlist";
}

/** Wishlist chunk loads on first click / hover intent. */
export function LazyWishlistHeaderButton({ locale }: { locale: AppLocale }) {
  const [ready, setReady] = useState(false);

  if (!ready) {
    return (
      <button
        type="button"
        className="touch-target inline-flex size-10 items-center justify-center rounded-md text-foreground transition hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        aria-label={wishlistOpenLabel(locale)}
        onClick={() => setReady(true)}
        onPointerEnter={() => setReady(true)}
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      </button>
    );
  }

  return <WishlistHeaderButton locale={locale} />;
}
