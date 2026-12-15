"use client";

import type { AppLocale } from "@/constants/i18n";
import dynamic from "next/dynamic";

/**
 * Code-split `HeaderSearch` but keep SSR — a deferred `rounded-md` shell swapped for a
 * `rounded-full` input felt like an abrupt shape jump before the focus grow.
 */
const HeaderSearch = dynamic(
  () => import("@/components/patterns/header-search").then((mod) => mod.HeaderSearch),
  { ssr: true },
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
