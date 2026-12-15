"use client";

import type { HeaderSearchDrawerProps } from "@/components/patterns/header-nav";
import type { HeaderMenuItem } from "@/infra/datocms/types-navigation";
import type { AppLocale } from "@/constants/i18n";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";

/**
 * Code-split `HeaderNav` (mega + mobile portal) but keep SSR so primary links
 * never blank on hard navigations (locale switch, refresh).
 */
const HeaderNav = dynamic(
  () => import("@/components/patterns/header-nav").then((mod) => mod.HeaderNav),
  { ssr: true },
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

export function HeaderNavLazy(props: HeaderNavLazyProps) {
  return <HeaderNav {...props} />;
}
