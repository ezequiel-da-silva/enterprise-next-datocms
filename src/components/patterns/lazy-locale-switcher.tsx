"use client";

import type { AppLocale } from "@/constants/i18n";
import { LOCALE_SHORT_CODE, localeSwitcherTriggerLabel } from "@/lib/seo/locale-tags";
import dynamic from "next/dynamic";
import { useState } from "react";

const LocaleSwitcher = dynamic(
  () => import("@/components/patterns/locale-switcher").then((mod) => mod.LocaleSwitcher),
  { ssr: false, loading: () => null },
);

type LazyLocaleSwitcherProps = {
  locale: AppLocale;
  hrefs: Record<AppLocale, string>;
  variant?: "compact" | "block";
  menuPlacement?: "up" | "down";
  className?: string;
};

/** Locale menu chunk loads on first click; menu opens immediately after mount. */
export function LazyLocaleSwitcher(props: LazyLocaleSwitcherProps) {
  const [ready, setReady] = useState(false);
  const short = LOCALE_SHORT_CODE[props.locale];
  const label = localeSwitcherTriggerLabel(props.locale, short);

  if (!ready) {
    const block = props.variant === "block";
    return (
      <button
        type="button"
        aria-label={label}
        aria-haspopup="true"
        aria-expanded={false}
        className={
          props.className ??
          [
            "touch-target cursor-pointer gap-2 rounded-md px-3 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            block
              ? "inline-flex w-full justify-between border border-border bg-background"
              : "inline-flex min-w-[5.5rem] justify-center border border-transparent",
          ].join(" ")
        }
        onClick={() => setReady(true)}
      >
        <span className="inline-flex items-center gap-2">
          <svg
            className="h-5 w-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.5 2.7 3.75 5.7 3.75 9S14.5 18.3 12 21c-2.5-2.7-3.75-5.7-3.75-9S9.5 5.7 12 3z" />
          </svg>
          <span className="w-6 text-left tabular-nums">{short}</span>
        </span>
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
    );
  }

  return <LocaleSwitcher {...props} defaultMenuOpen />;
}
