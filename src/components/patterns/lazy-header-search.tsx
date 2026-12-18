"use client";

import type { AppLocale } from "@/constants/i18n";
import dynamic from "next/dynamic";
import { Suspense } from "react";

/**
 * Code-split `HeaderSearch` but keep SSR — a deferred `rounded-md` shell swapped for a
 * `rounded-full` input felt like an abrupt shape jump before the focus grow.
 * Suspense wraps `useSearchParams` inside HeaderSearch (URL `q` sync on /pesquisar).
 */
const HeaderSearch = dynamic(
  () => import("@/components/patterns/header-search").then((mod) => mod.HeaderSearch),
  { ssr: true },
);

type LazyHeaderSearchProps = {
  action: string;
  locale: AppLocale;
  query?: string;
  placeholder?: string | null;
  submitLabel?: string | null;
  variant?: "header" | "drawer";
};

function HeaderSearchFallback({ variant = "header" }: LazyHeaderSearchProps) {
  const drawer = variant === "drawer";
  return (
    <div className={drawer ? "w-full" : "hidden w-full max-w-md lg:block"} aria-hidden>
      <div
        className={
          drawer
            ? "h-12 w-full rounded-full border border-border bg-background"
            : "h-12 w-full min-w-[12rem] rounded-full border border-border bg-background"
        }
        data-search-fallback=""
      />
    </div>
  );
}

export function LazyHeaderSearch(props: LazyHeaderSearchProps) {
  return (
    <Suspense fallback={<HeaderSearchFallback {...props} />}>
      <HeaderSearch {...props} />
    </Suspense>
  );
}