import {
  getCartSnapshot,
  prepareLocalizedCheckoutUrl,
  removeCartLineForDrawer,
  stampGaClientIdOnExistingCart,
  updateCartLineForDrawer,
} from "@/app/actions/cart";
import { DraftChrome, DraftContentLink } from "@/components/patterns/draft-chrome";
import { SkipLink } from "@/components/patterns/skip-link";
import { CartChrome } from "@/components/patterns/cart-chrome";
import { DocumentShell, documentShellViewport } from "@/app/document-shell";
import { GlobalHeader } from "@/components/patterns/global-header";
import { SiteAnnouncementStrip } from "@/components/patterns/site-announcement-strip";
import { SiteFooter } from "@/components/patterns/site-footer";
import { WishlistProvider } from "@/components/patterns/wishlist-provider";
import { JsonLdScript } from "@/components/patterns/seo-manager";
import { ConsentRoot } from "@/components/patterns/consent/consent-root";
import { APP_LOCALES, DEFAULT_APP_LOCALE, isAppLocale, type AppLocale } from "@/constants/i18n";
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
  getCartCopy,
  getChromeCopy,
  getConsentCopy,
} from "@/infra/datocms/get-ui-strings";
import { getGlobalSettings, pickGlobalSetting } from "@/infra/datocms/get-global-settings";
import { getSiteSeo, pickSiteSeo } from "@/infra/datocms/get-site-seo";
import { organizationLegalFromGlobalSetting } from "@/lib/seo/organization-legal";
import { resolveSiteOgImage } from "@/lib/seo/resolve-site-og-image";
import { getStaticParamsPages } from "@/infra/datocms/static-params";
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
import { buildGa4LinkerDomains } from "@/lib/analytics/ga4-linker";
import { isSpeedInsightsEnabled } from "@/lib/analytics/speed-insights-config";
import { readShopifyPrivacyConfig } from "@/lib/shopify/customer-privacy-config";
import { isCartEnabled } from "@/lib/shopify/cart-cookie";
import { isCustomerAccountEnabled } from "@/lib/shopify/customer-session";
import { isFreeGiftConfigured } from "@/lib/shopify/free-gift";
import { toCartDrawerCopy } from "@/lib/i18n/cart-drawer-copy";
import { buildLocaleSwitcherHrefs } from "@/lib/i18n/locale-switch-href";
import { schemaLanguage } from "@/lib/seo/locale-tags";
import { buildSiteJsonLdGraph } from "@/lib/seo/json-ld-site";
import { buildSiteIdentity, siteDefaultDocumentTitle } from "@/lib/seo/site-identity";
import type { Metadata, Viewport } from "next";
import { cache } from "react";

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
};

/** `[slug]` is locale (`/en`) or a legacy unprefixed CMS slug (`/page-two` → default locale chrome). */
function resolveLayoutLocale(slug: string): AppLocale {
  return isAppLocale(slug) ? slug : DEFAULT_APP_LOCALE;
}

export const viewport: Viewport = documentShellViewport;

export async function generateStaticParams() {
  const pages = await getStaticParamsPages();
  return [...APP_LOCALES.map((locale) => ({ slug: locale })), ...pages];
}

const loadLocaleChrome = cache(async (appLocale: AppLocale) => {
  const includeDrafts = false;
  const homePath = `/${appLocale}`;
  const [navigationResult, seoResult, searchPage, siteOg, globalSettingsResult] = await Promise.all([
    getNavigation(appLocale, includeDrafts),
    getSiteSeo(appLocale, includeDrafts),
    getSearchPage(appLocale, includeDrafts),
    resolveSiteOgImage(appLocale, includeDrafts),
    getGlobalSettings(appLocale, includeDrafts),
  ]);
  const localeHrefs = buildLocaleSwitcherHrefs(homePath);
  const navigation = pickNavigationData(navigationResult);
  const organizationLegal = organizationLegalFromGlobalSetting(
    pickGlobalSetting(globalSettingsResult),
  );
  const identity = {
    ...buildSiteIdentity({
      seo: pickSiteSeo(seoResult),
      logoUrl: navigation?.logo?.url,
      socialLinks: navigation?.socialLinks,
      legal: organizationLegal,
    }),
    fallbackOgImage: siteOg,
  };
  return {
    appLocale,
    navigation,
    localeHrefs,
    identity,
    organizationLegal,
    searchPath: searchPagePath(appLocale, searchPage),
  };
});

/**
 * Locale chrome defaults only — title template + description/OG fallback.
 * Do **not** set indexable `robots` or `alternates.canonical` for `/{locale}` here:
 * leaves own those via `buildDatoPageMetadata` / `buildMetadata`, and 404 /
 * unavailable must not inherit home SEO.
 */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const appLocale = resolveLayoutLocale(slug);
  const { identity } = await loadLocaleChrome(appLocale);
  const ogImage = identity.fallbackOgImage?.trim();
  return {
    title: {
      default: siteDefaultDocumentTitle(identity),
      template: `%s · ${identity.siteName}`,
    },
    description: identity.description,
    openGraph: {
      siteName: identity.siteName,
      ...(ogImage ? { images: [{ url: ogImage, alt: identity.fallbackTitle }] } : {}),
    },
  };
}

/**
 * Locale document root — `<html lang>` from URL `params.slug` (ISR-safe; no request APIs).
 * Session badges hydrate client-side; draft banner polls `/api/draft/status`.
 */
export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { slug } = await params;
  const appLocale = resolveLayoutLocale(slug);
  const { navigation, localeHrefs, identity, organizationLegal, searchPath } =
    await loadLocaleChrome(appLocale);

  const marketCountry = shopifyCountryFromLocale(appLocale);
  const cartEnabled = isCartEnabled();
  const accountEnabled = isCustomerAccountEnabled();
  const includeDrafts = false;

  const [privacyPolicyUrl, consentCopy, cartCopy, chromeCopy, marketPolicy, productsIndex, suggestedCollections, collectionsIndex] =
    await Promise.all([
      getShopPrivacyPolicyUrl(),
      getConsentCopy(appLocale),
      getCartCopy(appLocale),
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
          cartEnabled={cartEnabled}
          accountEnabled={accountEnabled}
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
        organizationLegal={organizationLegal}
      />
    </>
  );

  return (
    <DocumentShell lang={schemaLanguage(appLocale)}>
      <div className="flex min-h-0 flex-1 flex-col">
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
          initialConsent={null}
          gaMeasurementId={readGaMeasurementId()}
          speedInsightsEnabled={isSpeedInsightsEnabled()}
          shopifyPrivacy={readShopifyPrivacyConfig()}
          privacyPolicyUrl={privacyPolicyUrl}
          nonce={null}
          locale={appLocale}
          stampGaClientId={stampGaClientIdOnExistingCart}
          gaLinkerDomains={buildGa4LinkerDomains()}
        />
        <DraftContentLink />
      </div>
    </DocumentShell>
  );
}
