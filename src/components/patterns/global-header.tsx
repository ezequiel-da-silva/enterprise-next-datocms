import { Container } from "@/components/atoms/container";
import { ChromeSessionControls } from "@/components/patterns/chrome-session-controls";
import {
  LazyHeaderSearch,
  LazyLocaleSwitcher,
} from "@/components/patterns/global-header-lazy";
import { HeaderNavLazy } from "@/components/patterns/header-nav-lazy";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { WishlistHeaderButton } from "@/components/patterns/wishlist-header-button";
import type { NavigationData } from "@/infra/datocms/types-navigation";
import { isNavigationMegaMenu } from "@/lib/datocms/is-navigation-mega-menu";
import type { AppLocale } from "@/constants/i18n";
import { isSearchPageHref } from "@/lib/i18n/nav-href";
import { homeBreadcrumbPath } from "@/lib/seo/breadcrumb-labels";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { getSiteName } from "@/lib/seo/site-config";

const SITE_WORDMARK = process.env.NEXT_PUBLIC_SITE_WORDMARK ?? getSiteName();

function homeAriaLabel(locale: AppLocale): string {
  if (locale === "pt") return "Início";
  if (locale === "es") return "Inicio";
  return "Home";
}

type GlobalHeaderProps = {
  data: NavigationData | null;
  locale: AppLocale;
  localeHrefs: Record<AppLocale, string>;
  searchPath: string;
  searchQuery?: string;
  /** Cart UI enabled (`SHOPIFY_CART_ENABLED`) — badge hydrates from `nd-cart-count`. */
  cartEnabled?: boolean;
  /** Account UI enabled — signed-in dot hydrates from `nd-customer-ui`. */
  accountEnabled?: boolean;
  /** Mega-menu shop-all CTA (collections index). */
  shopAllHref?: string | null;
  shopAllLabel?: string | null;
};

export function GlobalHeader({
  data,
  locale,
  localeHrefs,
  searchPath,
  searchQuery,
  cartEnabled = false,
  accountEnabled = false,
  shopAllHref = null,
  shopAllLabel = null,
}: GlobalHeaderProps) {
  const logo = data?.logo;
  const showTheme = data?.showThemeToggle === true;
  const showSearch = data?.showHeaderSearch === true;
  /** Com lupa no chrome, omite o item modular que aponta à página de busca. */
  const menuLinks = (data?.menuLinks?.filter(Boolean) ?? []).filter((item) => {
    if (isNavigationMegaMenu(item)) return true;
    return !(showSearch && isSearchPageHref(item.navItemLink, searchPath, locale));
  });
  const themeToggle = showTheme ? (
    <ThemeToggle key="header-theme-toggle" locale={locale} />
  ) : null;
  const searchToggle: ReactNode = showSearch ? (
    <LazyHeaderSearch
      key="header-search"
      action={searchPath}
      locale={locale}
      query={searchQuery}
      placeholder={data?.headerSearchPlaceholder}
      submitLabel={data?.headerSearchSubmitLabel}
    />
  ) : null;
  const searchDrawer = showSearch
    ? {
        action: searchPath,
        locale,
        query: searchQuery,
        placeholder: data?.headerSearchPlaceholder,
        submitLabel: data?.headerSearchSubmitLabel,
      }
    : null;
  const localeSwitcher: ReactNode = (
    <LazyLocaleSwitcher key="header-locale-switcher" locale={locale} hrefs={localeHrefs} />
  );
  const localeSwitcherDrawer: ReactNode = (
    <LazyLocaleSwitcher
      key="header-locale-switcher-drawer"
      locale={locale}
      hrefs={localeHrefs}
      menuPlacement="up"
    />
  );
  const homeHref = homeBreadcrumbPath(locale);
  const homeLabel = homeAriaLabel(locale);
  const showCommerce = cartEnabled || accountEnabled;

  return (
    <header className="relative h-16 overflow-visible border-b border-border/80 bg-background">
      <Container
        size="lg"
        name="GlobalHeader"
        className="flex h-full items-center gap-x-2 pt-[env(safe-area-inset-top,0px)] lg:gap-x-3 xl:gap-x-4"
      >
        <Link
          href={homeHref}
          className="touch-target relative z-10 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="sr-only">{homeLabel}</span>
          {logo?.url ? (
            <Image
              src={logo.url}
              alt=""
              width={logo.width ?? 160}
              height={logo.height ?? 40}
              sizes="160px"
              loading="eager"
              className="h-8 w-auto max-w-[10rem] object-contain object-left"
            />
          ) : (
            <span aria-hidden className="text-sm font-semibold tracking-tight text-foreground">
              {SITE_WORDMARK}
            </span>
          )}
        </Link>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-1 lg:gap-1.5 xl:gap-2">
          {menuLinks.length > 0 ? (
            <HeaderNavLazy
              menuLinks={menuLinks}
              locale={locale}
              themeToggle={themeToggle}
              searchToggle={searchToggle}
              searchDrawer={searchDrawer}
              localeSwitcher={localeSwitcher}
              localeSwitcherDrawer={localeSwitcherDrawer}
              shopAllHref={shopAllHref}
              shopAllLabel={shopAllLabel}
              accountBlock={
                accountEnabled ? (
                  <ChromeSessionControls
                    locale={locale}
                    cartEnabled={false}
                    accountEnabled
                    variant="menu-row"
                  />
                ) : undefined
              }
            />
          ) : (
            <div className="hidden shrink-0 items-center gap-2 lg:flex">
              {searchToggle}
              {localeSwitcher}
              {themeToggle}
            </div>
          )}
          {accountEnabled ? (
            <ChromeSessionControls
              locale={locale}
              cartEnabled={false}
              accountEnabled
              className="hidden lg:inline-flex"
            />
          ) : null}
          {/* Eager chrome heart — lazy+`loading:null` flickered on reload when the pointer
              already sat on the icon (Jakob / CLS). Badge still hydrates after localStorage. */}
          {showCommerce ? <WishlistHeaderButton locale={locale} /> : null}
          {cartEnabled ? (
            <ChromeSessionControls locale={locale} cartEnabled accountEnabled={false} />
          ) : null}
        </div>
      </Container>
    </header>
  );
}
