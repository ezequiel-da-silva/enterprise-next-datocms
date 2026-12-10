"use client";

import type { AppLocale } from "@/constants/i18n";
import dynamic from "next/dynamic";

const HeaderSearch = dynamic(
  () => import("@/components/patterns/header-search").then((mod) => mod.HeaderSearch),
  { ssr: false, loading: () => null },
);

const WishlistHeaderButton = dynamic(
  () => import("@/components/patterns/wishlist-header-button").then((mod) => mod.WishlistHeaderButton),
  { ssr: false, loading: () => null },
);

type LazyHeaderSearchProps = {
  action: string;
  locale: AppLocale;
  query?: string;
  submitLabel?: string | null;
};

export function LazyHeaderSearch(props: LazyHeaderSearchProps) {
  return <HeaderSearch {...props} />;
}

export function LazyWishlistHeaderButton({ locale }: { locale: AppLocale }) {
  return <WishlistHeaderButton locale={locale} />;
}
