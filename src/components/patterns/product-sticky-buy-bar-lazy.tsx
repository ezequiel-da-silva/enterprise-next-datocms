"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

const ProductStickyBuyBar = dynamic(
  () => import("@/components/patterns/product-sticky-buy-bar").then((mod) => mod.ProductStickyBuyBar),
  {
    ssr: true,
    loading: () => <div className="hidden min-h-14" aria-hidden />,
  },
);

type ProductStickyBuyBarLazyProps = {
  title: string;
  priceLabel: string;
  discountBadge?: string | null;
  thumbnailUrl?: string | null;
  thumbnailAlt?: string;
  visible: boolean;
  children: ReactNode;
};

/** Deferred sticky ATC strip (mobile bottom / desktop top) — loaded after the buy box hydrates. */
export function ProductStickyBuyBarLazy(props: ProductStickyBuyBarLazyProps) {
  return <ProductStickyBuyBar {...props} />;
}
