import { DEFAULT_APP_LOCALE, type AppLocale } from "@/constants/i18n";
import { getSiteSeo, pickSiteSeo } from "@/infra/datocms/get-site-seo";
import { buildSiteIdentity } from "@/lib/seo/site-identity";
import { cache } from "react";

/**
 * Global Dato OG for `locale`, falling back to `en`, then `/og-default.png`.
 * Cached per request so layout + page metadata share the same reads.
 */
export const resolveSiteOgImage = cache(async function resolveSiteOgImage(
  locale: AppLocale,
  includeDrafts: boolean,
): Promise<string> {
  const localeResult = await getSiteSeo(locale, includeDrafts);
  const localeSeo = pickSiteSeo(localeResult);
  if (locale === DEFAULT_APP_LOCALE) {
    return buildSiteIdentity({ seo: localeSeo }).fallbackOgImage;
  }
  const enResult = await getSiteSeo(DEFAULT_APP_LOCALE, includeDrafts);
  return buildSiteIdentity({ seo: localeSeo, seoEn: pickSiteSeo(enResult) }).fallbackOgImage;
});
