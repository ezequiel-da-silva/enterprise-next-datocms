"use client";

import type { AppLocale } from "@/constants/i18n";
import type { ConsentState } from "@/lib/consent/consent-cookie";
import type { ConsentCopy } from "@/lib/i18n/consent-copy";
import { needsNonceCsp } from "@/lib/security/csp";
import type { ShopifyPrivacyConfig } from "@/lib/shopify/customer-privacy-config";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { InitialConsentContext } from "./consent-store";
import type { StampGaClientIdAction } from "./google-analytics";

/** Client-only: layout cannot read cookies under ISR, so SSR would flash the banner for returning visitors. */
const CookieConsentBanner = dynamic(
  () => import("./cookie-consent-banner").then((mod) => mod.CookieConsentBanner),
  { ssr: false, loading: () => null },
);

const GoogleAnalytics = dynamic(
  () => import("./google-analytics").then((mod) => mod.GoogleAnalytics),
  { ssr: false, loading: () => null },
);

const SpeedInsightsRoot = dynamic(
  () => import("./speed-insights-root").then((mod) => mod.SpeedInsightsRoot),
  { ssr: false, loading: () => null },
);

type ConsentRootProps = {
  copy: ConsentCopy;
  initialConsent: ConsentState | null;
  gaMeasurementId: string | null;
  speedInsightsEnabled: boolean;
  shopifyPrivacy: ShopifyPrivacyConfig | null;
  privacyPolicyUrl: string | null;
  nonce: string | null;
  locale: AppLocale;
  stampGaClientId: StampGaClientIdAction;
  /** Shopify checkout hosts for GA4 cross-domain linker (server-built). */
  gaLinkerDomains?: string[];
};

export function ConsentRoot({
  copy,
  initialConsent,
  gaMeasurementId,
  speedInsightsEnabled,
  shopifyPrivacy,
  privacyPolicyUrl,
  nonce,
  locale,
  stampGaClientId,
  gaLinkerDomains = [],
}: ConsentRootProps) {
  const pathname = usePathname() ?? "/";
  /** Session routes mount GA with a real nonce in `(session)/layout` — skip here (nonce is null under static CSP). */
  const skipAnalytics = needsNonceCsp(pathname, false);

  return (
    <InitialConsentContext.Provider value={initialConsent}>
      <CookieConsentBanner copy={copy} privacyPolicyUrl={privacyPolicyUrl} shopifyPrivacy={shopifyPrivacy} />
      {!skipAnalytics && gaMeasurementId ? (
        <GoogleAnalytics
          measurementId={gaMeasurementId}
          nonce={nonce}
          locale={locale}
          stampGaClientId={stampGaClientId}
          linkerDomains={gaLinkerDomains}
        />
      ) : null}
      {!skipAnalytics && speedInsightsEnabled ? <SpeedInsightsRoot /> : null}
    </InitialConsentContext.Provider>
  );
}
