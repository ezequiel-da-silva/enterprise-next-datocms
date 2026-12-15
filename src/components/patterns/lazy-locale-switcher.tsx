"use client";

import type { AppLocale } from "@/constants/i18n";
import dynamic from "next/dynamic";

/**
 * Code-split `LocaleSwitcher` but keep SSR — a deferred shell + `loading: null`
 * blanked the trigger on the first click (unmount shell → empty → real control).
 */
const LocaleSwitcher = dynamic(
  () => import("@/components/patterns/locale-switcher").then((mod) => mod.LocaleSwitcher),
  { ssr: true },
);

type LazyLocaleSwitcherProps = {
  locale: AppLocale;
  hrefs: Record<AppLocale, string>;
  variant?: "compact" | "block";
  menuPlacement?: "up" | "down";
  className?: string;
};

export function LazyLocaleSwitcher(props: LazyLocaleSwitcherProps) {
  return <LocaleSwitcher {...props} />;
}
