import { brandChromeColors, buildThemeCssVariables } from "@/config/theme.config";
import { DraftChrome, DraftContentLink } from "@/components/patterns/draft-chrome";
import { SkipLink } from "@/components/patterns/skip-link";
import {
  getCartSnapshot,
  prepareLocalizedCheckoutUrl,
  removeCartLineForDrawer,
  stampGaClientIdOnExistingCart,
  updateCartLineForDrawer,
} from "@/app/actions/cart";
import { toCartDrawerCopy } from "@/lib/i18n/cart-drawer-copy";
import { CartChrome } from "@/components/patterns/cart-chrome";
import { GlobalHeader } from "@/components/patterns/global-header";
import { SiteAnnouncementStrip } from "@/components/patterns/site-announcement-strip";
import { SiteFooter } from "@/components/patterns/site-footer";
import { isFreeGiftConfigured } from "@/lib/shopify/free-gift";
import { WishlistProvider } from "@/components/patterns/wishlist-provider";
import { JsonLdScript } from "@/components/patterns/seo-manager";
import { buildThemeBootScript } from "@/lib/theme-boot-script";
import { DEFAULT_APP_LOCALE, REQUEST_LOCALE_HEADER, REQUEST_PATHNAME_HEADER, REQUEST_SEARCH_HEADER, appLocaleFromParam } from "@/constants/i18n";
import { THEME_COOKIE_NAME, isThemeMode } from "@/constants/theme";
import { getEmptyStateCollections } from "@/infra/datocms/get-empty-state-collections";
import { pickNavigationData, getNavigation } from "@/infra/datocms/get-navigation";
import {
  collectionsIndexPath,
  getCollectionsIndexPage,
} from "@/infra/datocms/get-collections-index-page";
import {
  getProductsIndexPage,
  productsIndexPath,
} from "@/infra/datocms/get-products-index-page";
import { getSearchPage, searchPagePath } from "@/infra/datocms/get-search-page";
import { getMarketPolicy } from "@/infra/datocms/get-market-policy";
import {
  getAccountCopy,
  getCartCopy,
  getChromeCopy,
  getConsentCopy,
} from "@/infra/datocms/get-ui-strings";
import { getSiteSeo, pickSiteSeo } from "@/infra/datocms/get-site-seo";
import { ConsentRoot } from "@/components/patterns/consent/consent-root";
import { getShopPrivacyPolicyUrl } from "@/infra/shopify/storefront";
import {
  formatAnnouncementStrip,
  formatFooterMarketSummary,
} from "@/lib/seo/format-announcement-strip";
import {
  currencyForShopifyCountry,
  formatMarketPolicyTrustNote,
} from "@/lib/seo/format-market-policy-trust";
import { shopifyCountryFromLocale } from "@/lib/shopify/locale-map";
import { readGaMeasurementId } from "@/lib/analytics/ga-config";
import { isSpeedInsightsEnabled } from "@/lib/analytics/speed-insights-config";
import { CONSENT_COOKIE, parseConsent } from "@/lib/consent/consent-cookie";
import { readShopifyPrivacyConfig } from "@/lib/shopify/customer-privacy-config";
import { CART_COUNT_COOKIE, isCartEnabled, readCartCountCookie } from "@/lib/shopify/cart-cookie";
import {
  CUSTOMER_COOKIE,
  isCustomerAccountEnabled,
  readCustomerSession,
} from "@/lib/shopify/customer-session";
import { cn } from "@/lib/cn";
import { appendLocaleSwitcherSearch } from "@/lib/i18n/locale-switch-href";
import { resolveLocaleSwitcherHrefs } from "@/lib/i18n/resolve-locale-switcher-hrefs";
import { readSearchQuery } from "@/lib/datocms/search-query";
import { getNonce } from "@/lib/nonce";
import { buildMetadata } from "@/lib/seo";
import { schemaLanguage } from "@/lib/seo/locale-tags";
import { buildSiteJsonLdGraph } from "@/lib/seo/json-ld-site";
import { buildSiteIdentity, siteDefaultDocumentTitle } from "@/lib/seo/site-identity";
import type { Metadata, Viewport } from "next";
import { cookies, draftMode, headers } from "next/headers";
import { Inter, Roboto_Mono } from "next/font/google";
import { cache } from "react";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: true,
  preload: true,
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-roboto-mono",
  display: "swap",
  adjustFontFallback: true,
  preload: false,
});

const fontVariables = `${inter.variable} ${robotoMono.variable}`;

const loadLayoutChrome = cache(async () => {
  const headerStore = await headers();
  const localeHeader = headerStore.get(REQUEST_LOCALE_HEADER);
  const appLocale = appLocaleFromParam(localeHeader ?? "") ?? DEFAULT_APP_LOCALE;
  const { isEnabled } = await draftMode();
  const pathname = headerStore.get(REQUEST_PATHNAME_HEADER) ?? `/${appLocale}`;
  const search = headerStore.get(REQUEST_SEARCH_HEADER) ?? "";
  const query = readSearchQuery(new URLSearchParams(search.startsWith("?") ? search.slice(1) : search).get("q"));
  const [navigationResult, seoResult, resolvedHrefs, searchPage] = await Promise.all([
    getNavigation(appLocale, isEnabled),
    getSiteSeo(appLocale, isEnabled),
    resolveLocaleSwitcherHrefs(pathname, appLocale, isEnabled),
    getSearchPage(appLocale, isEnabled),
  ]);
  const localeHrefs = appendLocaleSwitcherSearch(resolvedHrefs, query);
  const navigation = pickNavigationData(navigationResult);
  const identity = buildSiteIdentity({
    seo: pickSiteSeo(seoResult),
    logoUrl: navigation?.logo?.url,
    socialLinks: navigation?.socialLinks,
  });
  return {
    appLocale,
    navigation,
    localeHrefs,
    identity,
    searchPath: searchPagePath(appLocale, searchPage),
    searchQuery: query,
  };
});

export async function generateMetadata(): Promise<Metadata> {
  const { appLocale, identity } = await loadLayoutChrome();
  const title = identity.fallbackTitle;
  return {
    ...buildMetadata({
      title,
      description: identity.description,
      path: "/",
      openGraphImage: identity.fallbackOgImage,
      locale: appLocale,
    }),
    title: {
      default: siteDefaultDocumentTitle(identity),
      template: `%s · ${identity.siteName}`,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: brandChromeColors.lightBackground },
    { media: "(prefers-color-scheme: dark)", color: brandChromeColors.darkBackground },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = await getNonce();
  const { appLocale, navigation, localeHrefs, identity, searchPath, searchQuery } =
    await loadLayoutChrome();

  const cookieStore = await cookies();
  const themeCookie = cookieStore.get(THEME_COOKIE_NAME)?.value;
  const initialThemeMode = isThemeMode(themeCookie) ? themeCookie : undefined;
  const serverDark = initialThemeMode === "dark";
  const accountEnabled = isCustomerAccountEnabled();
  const customerSession = accountEnabled ? readCustomerSession(cookieStore.get(CUSTOMER_COOKIE)?.value) : null;
  const cartCount = isCartEnabled()
    ? readCartCountCookie(cookieStore.get(CART_COUNT_COOKIE)?.value)
    : null;
  const initialConsent = parseConsent(cookieStore.get(CONSENT_COOKIE)?.value);
  const marketCountry = shopifyCountryFromLocale(appLocale);
  const { isEnabled: includeDrafts } = await draftMode();
  const cartEnabled = isCartEnabled();
  const [privacyPolicyUrl, consentCopy, cartCopy, accountCopy, chromeCopy, marketPolicy, productsIndex, suggestedCollections, collectionsIndex] =
    await Promise.all([
      getShopPrivacyPolicyUrl(),
      getConsentCopy(appLocale),
      getCartCopy(appLocale),
      getAccountCopy(appLocale),
      getChromeCopy(appLocale),
      getMarketPolicy(marketCountry),
      cartEnabled ? getProductsIndexPage(appLocale, includeDrafts) : Promise.resolve(null),
      cartEnabled ? getEmptyStateCollections(appLocale, includeDrafts) : Promise.resolve([]),
      getCollectionsIndexPage(appLocale, includeDrafts),
    ]);
  const marketCurrencyCode = currencyForShopifyCountry(marketCountry);
  const cartShopPath = productsIndexPath(appLocale, productsIndex);
  const cartTrustNote = formatMarketPolicyTrustNote(appLocale, marketPolicy, marketCurrencyCode);
  const announcementText = formatAnnouncementStrip(
    appLocale,
    marketPolicy,
    marketCurrencyCode,
    chromeCopy,
  );
  const footerMarketSummary = formatFooterMarketSummary(
    appLocale,
    marketCountry,
    marketCurrencyCode,
    marketPolicy,
    chromeCopy,
  );
  const themeCss = buildThemeCssVariables();

  const siteJsonLd = buildSiteJsonLdGraph(identity, searchPath);

  const pageChrome = (
    <>
      <SiteAnnouncementStrip
        text={announcementText}
        href={announcementText ? `/${appLocale}/refund-policy` : null}
      />
      <div className="site-chrome sticky top-0 z-50 overflow-visible">
        <DraftChrome />
        <GlobalHeader
          data={navigation}
          locale={appLocale}
          localeHrefs={localeHrefs}
          searchPath={searchPath}
          searchQuery={searchQuery}
          initialThemeMode={initialThemeMode}
          cartCount={cartCount}
          accountSignedIn={accountEnabled ? customerSession !== null : null}
          cartLinkLabel={cartCopy.linkLabel(cartCount ?? 0)}
          accountLinkLabel={accountCopy.linkLabel(customerSession !== null)}
          shopAllHref={collectionsIndexPath(appLocale, collectionsIndex)}
          shopAllLabel={chromeCopy.megaMenuShopAll}
        />
      </div>
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter
        data={navigation}
        locale={appLocale}
        cookiePreferencesLabel={consentCopy.manage}
        brandTagline={chromeCopy.footerBrandTagline}
        marketSummary={footerMarketSummary}
        secureCheckoutNote={chromeCopy.footerSecureCheckout}
        paymentsLabel={chromeCopy.footerPaymentsLabel}
        showPix={appLocale === "pt"}
      />
    </>
  );

  return (
    <html
      lang={schemaLanguage(appLocale)}
      suppressHydrationWarning
      data-theme={initialThemeMode}
      className={cn(fontVariables, "h-full", serverDark && "dark")}
    >
      <head>
        <link rel="preconnect" href="https://www.datocms-assets.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.datocms-assets.com" />
        <link rel="preconnect" href="https://image.mux.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://image.mux.com" />
        <link rel="preconnect" href="https://cdn.shopify.com" />
      </head>
      <body className="relative flex min-h-dvh flex-col bg-background text-foreground">
        <script
          nonce={nonce ?? undefined}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: buildThemeBootScript() }}
        />
        <SkipLink locale={appLocale} />
        <JsonLdScript graph={siteJsonLd} />
        <WishlistProvider>
          {cartEnabled ? (
            <CartChrome
              locale={appLocale}
              copy={toCartDrawerCopy(cartCopy)}
              trustNote={cartTrustNote}
              freeShippingThreshold={marketPolicy?.freeShippingThreshold ?? null}
              marketCurrencyCode={marketCurrencyCode}
              shippingRate={marketPolicy?.shippingRate ?? null}
              shopPath={cartShopPath}
              suggestedCollections={suggestedCollections}
              freeGiftEnabled={isFreeGiftConfigured()}
              prepareCheckoutUrl={prepareLocalizedCheckoutUrl}
              loadCartSnapshot={getCartSnapshot}
              lineActions={{ updateLine: updateCartLineForDrawer, removeLine: removeCartLineForDrawer }}
            >
              {pageChrome}
            </CartChrome>
          ) : (
            pageChrome
          )}
        </WishlistProvider>
        <ConsentRoot
          copy={consentCopy}
          initialConsent={initialConsent}
          gaMeasurementId={readGaMeasurementId()}
          speedInsightsEnabled={isSpeedInsightsEnabled()}
          shopifyPrivacy={readShopifyPrivacyConfig()}
          privacyPolicyUrl={privacyPolicyUrl}
          nonce={nonce ?? null}
          locale={appLocale}
          stampGaClientId={stampGaClientIdOnExistingCart}
        />
        {/*
          Única injeção: paletas depois do bundle Tailwind (`@theme` em globals.css).
          Ver comentário em buildThemeCssVariables().
        */}
        <style
          nonce={nonce ?? undefined}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeCss }}
        />
        <DraftContentLink />
      </body>
    </html>
  );
}
