import NotFoundDefault from "../(edge)/not-found";
import { DEFAULT_APP_LOCALE, isAppLocale, type AppLocale } from "@/constants/i18n";
import { notFoundCopy } from "@/lib/i18n/not-found-copy";
import { getSiteName } from "@/lib/seo/site-config";
import type { Metadata } from "next";

type LocaleNotFoundProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: LocaleNotFoundProps): Promise<Metadata> {
  const { slug } = await params;
  const locale: AppLocale = isAppLocale(slug) ? slug : DEFAULT_APP_LOCALE;
  const copy = notFoundCopy(locale);
  return {
    title: `${copy.title} · ${getSiteName()}`,
    description: copy.description,
    robots: { index: false, follow: false },
  };
}

export default NotFoundDefault;