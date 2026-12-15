import { brandChromeColors } from "@/config/theme.config";
import { DEFAULT_APP_LOCALE, type AppLocale } from "@/constants/i18n";
import { getSiteSeo, pickSiteSeo } from "@/infra/datocms/get-site-seo";
import { PWA_ICON_SIZES } from "@/lib/seo/pwa-brand-icon";
import { getSiteBaseUrl } from "@/lib/seo/site-config";
import { buildSiteIdentity } from "@/lib/seo/site-identity";
import { manifestLang } from "@/lib/seo/locale-tags";
import type { MetadataRoute } from "next";

/** Install entry locale (BR-first). Does not change {@link DEFAULT_APP_LOCALE}. */
const PWA_START_LOCALE: AppLocale = "pt";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const base = getSiteBaseUrl().replace(/\/$/, "");
  const seoResult = await getSiteSeo(DEFAULT_APP_LOCALE, false);
  const identity = buildSiteIdentity({ seo: pickSiteSeo(seoResult) });
  const name = identity.siteName;

  const pwaIcons = PWA_ICON_SIZES.flatMap((size) => {
    const src = `${base}/pwa-icon/${size}`;
    const sizes = `${size}x${size}`;
    return [
      { src, sizes, type: "image/png" as const, purpose: "maskable" as const },
      { src, sizes, type: "image/png" as const, purpose: "any" as const },
    ];
  });

  return {
    name,
    short_name: name.length > 12 ? name.slice(0, 12) : name,
    description: identity.description,
    start_url: `/${PWA_START_LOCALE}`,
    display: "standalone",
    background_color: brandChromeColors.lightBackground,
    theme_color: brandChromeColors.darkCard,
    lang: manifestLang(PWA_START_LOCALE),
    icons: [
      {
        src: `${base}/icon`,
        sizes: "32x32",
        type: "image/png",
        purpose: "any",
      },
      {
        src: `${base}/apple-icon`,
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
      ...pwaIcons,
    ],
  };
}
