import { stampGaClientIdOnExistingCart } from "@/app/actions/cart";
import { ThemeBootScript } from "@/components/atoms/theme-boot-script";
import { GoogleAnalytics } from "@/components/patterns/consent/google-analytics";
import { SpeedInsightsRoot } from "@/components/patterns/consent/speed-insights-root";
import { isAppLocale, type AppLocale } from "@/constants/i18n";
import { readGaMeasurementId } from "@/lib/analytics/ga-config";
import { buildGa4LinkerDomains } from "@/lib/analytics/ga4-linker";
import { isSpeedInsightsEnabled } from "@/lib/analytics/speed-insights-config";
import { getNonce } from "@/lib/nonce";
import { notFound } from "next/navigation";

/**
 * Cart / account / wishlist / order — proxy emits nonce + `strict-dynamic`.
 * `getNonce()` here is fine: these segments are already dynamic.
 * GA/Speed Insights mount here (not ConsentRoot) so scripts get a real nonce.
 */
export default async function SessionSegmentLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}>) {
  const { slug } = await params;
  if (!isAppLocale(slug)) notFound();
  const locale: AppLocale = slug;
  const nonce = (await getNonce()) ?? null;
  const gaMeasurementId = readGaMeasurementId();
  const speedInsightsEnabled = isSpeedInsightsEnabled();

  return (
    <>
      <ThemeBootScript nonce={nonce ?? undefined} />
      {gaMeasurementId ? (
        <GoogleAnalytics
          measurementId={gaMeasurementId}
          nonce={nonce}
          locale={locale}
          stampGaClientId={stampGaClientIdOnExistingCart}
          linkerDomains={buildGa4LinkerDomains()}
        />
      ) : null}
      {speedInsightsEnabled ? <SpeedInsightsRoot /> : null}
      {children}
    </>
  );
}
