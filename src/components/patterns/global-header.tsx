import { Container } from "@/components/atoms/container";
import { AccountLink } from "@/components/patterns/account-link";
import { CartHeaderButton } from "@/components/patterns/cart-header-button";
import { WishlistHeaderButton } from "@/components/patterns/wishlist-header-button";
import { HeaderNav } from "@/components/patterns/header-nav";
import { HeaderSearch } from "@/components/patterns/header-search";
import { HeaderSearchForm } from "@/components/patterns/header-search-form";
import { LocaleSwitcher } from "@/components/patterns/locale-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { isNavigationMegaMenu, type NavigationData } from "@/infra/datocms/types-navigation";
import type { AppLocale } from "@/constants/i18n";
import type { ThemeMode } from "@/constants/theme";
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
  /** Cookie `nd-theme` no SSR — evita skeleton no ThemeToggle. */
  initialThemeMode?: ThemeMode;
  /** `null`/omitido = carrinho desligado (`SHOPIFY_CART_ENABLED`); número = itens no cookie `nd-cart-count`. */
  cartCount?: number | null;
  /** `null`/omitido = conta desligada; booleano = cookie `nd-customer` presente. */
  accountSignedIn?: boolean | null;
  /** Accessible names of the icon links (CMS `ui_string` over the built-in copy). */
  cartLinkLabel?: string;
  accountLinkLabel?: string;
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
  initialThemeMode,
  cartCount,
  accountSignedIn,
  cartLinkLabel = "",
  accountLinkLabel = "",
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
    <ThemeToggle key="header-theme-toggle" locale={locale} initialMode={initialThemeMode} />
  ) : null;
  const searchToggle: ReactNode = showSearch ? (
    <HeaderSearch
      key="header-search"
      action={searchPath}
      locale={locale}
      query={searchQuery}
      placeholder={data?.headerSearchPlaceholder}
      submitLabel={data?.headerSearchSubmitLabel}
    />
  ) : null;
  const searchBlock: ReactNode = showSearch ? (
    <HeaderSearchForm
      key="header-search-block"
      action={searchPath}
      locale={locale}
      query={searchQuery}
      placeholder={data?.headerSearchPlaceholder}
      submitLabel={data?.headerSearchSubmitLabel}
      variant="block"
      inputId="header-search-query-menu"
    />
  ) : null;
  const localeSwitcher: ReactNode = (
    <LocaleSwitcher key="header-locale-switcher" locale={locale} hrefs={localeHrefs} />
  );
  const localeSwitcherDrawer: ReactNode = (
    <LocaleSwitcher
      key="header-locale-switcher-drawer"
      locale={locale}
      hrefs={localeHrefs}
      menuPlacement="up"
    />
  );
  const homeHref = homeBreadcrumbPath(locale);
  const homeLabel = homeAriaLabel(locale);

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
            <span
              className="relative block h-8 max-w-[10rem] shrink-0 overflow-hidden px-1"
              style={{
                aspectRatio: `${logo.width ?? 160} / ${logo.height ?? 40}`,
              }}
            >
              <Image
                src={logo.url}
                alt=""
                width={logo.width ?? 160}
                height={logo.height ?? 40}
                sizes="160px"
                loading="eager"
                className="h-full w-full object-contain object-left"
              />
            </span>
          ) : (
            <span aria-hidden className="text-sm font-semibold tracking-tight text-foreground">
              {SITE_WORDMARK}
            </span>
          )}
        </Link>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-1 lg:gap-1.5 xl:gap-2">
          {menuLinks.length > 0 ? (
            <HeaderNav
              menuLinks={menuLinks}
              locale={locale}
              themeToggle={themeToggle}
              searchToggle={searchToggle}
              searchBlock={searchBlock}
              localeSwitcher={localeSwitcher}
              localeSwitcherDrawer={localeSwitcherDrawer}
              shopAllHref={shopAllHref}
              shopAllLabel={shopAllLabel}
              accountBlock={
                typeof accountSignedIn === "boolean" ? (
                  <AccountLink
                    locale={locale}
                    signedIn={accountSignedIn}
                    label={accountLinkLabel}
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
          {typeof accountSignedIn === "boolean" ? (
            <AccountLink
              locale={locale}
              signedIn={accountSignedIn}
              label={accountLinkLabel}
              className="hidden lg:inline-flex"
            />
          ) : null}
          {typeof cartCount === "number" || typeof accountSignedIn === "boolean" ? (
            <WishlistHeaderButton locale={locale} />
          ) : null}
          {typeof cartCount === "number" ? (
            <CartHeaderButton locale={locale} count={cartCount} label={cartLinkLabel} />
          ) : null}
        </div>
      </Container>
    </header>
  );
}
