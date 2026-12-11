"use client";

import type { HeaderSearchDrawerProps } from "@/components/patterns/header-nav";
import type { HeaderMenuItem } from "@/infra/datocms/types-navigation";
import type { AppLocale } from "@/constants/i18n";
import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";

const HeaderNav = dynamic(
  () => import("@/components/patterns/header-nav").then((mod) => mod.HeaderNav),
  { ssr: false, loading: () => null },
);

type HeaderNavLazyProps = {
  menuLinks: HeaderMenuItem[];
  locale: AppLocale;
  themeToggle: ReactNode;
  searchToggle: ReactNode;
  searchDrawer?: HeaderSearchDrawerProps | null;
  localeSwitcher: ReactNode;
  localeSwitcherDrawer: ReactNode;
  accountBlock?: ReactNode;
  shopAllHref?: string | null;
  shopAllLabel?: string | null;
};

function menuOpenLabel(locale: AppLocale): string {
  if (locale === "pt") return "Abrir menu";
  if (locale === "es") return "Abrir menú";
  return "Open menu";
}

/**
 * Defers `HeaderNav` (+ mega-menu / mobile portal) until first interaction or idle.
 */
export function HeaderNavLazy(props: HeaderNavLazyProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;
    const ric = window.requestIdleCallback?.bind(window);
    if (!ric) {
      const t = window.setTimeout(() => setReady(true), 1200);
      return () => window.clearTimeout(t);
    }
    const id = ric(() => setReady(true), { timeout: 2500 });
    return () => window.cancelIdleCallback?.(id);
  }, [ready]);

  if (!ready) {
    return (
      <div
        className="flex min-w-0 flex-1 items-center justify-end gap-1 lg:justify-between"
        onPointerEnter={() => setReady(true)}
      >
        <div className="hidden min-h-10 flex-1 lg:block" aria-hidden />
        <button
          type="button"
          className="touch-target inline-flex size-10 items-center justify-center rounded-md border border-border lg:hidden"
          aria-label={menuOpenLabel(props.locale)}
          onClick={() => setReady(true)}
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex items-center gap-1">
          {props.searchToggle}
          {props.localeSwitcher}
          {props.themeToggle}
        </div>
      </div>
    );
  }

  return <HeaderNav {...props} />;
}
