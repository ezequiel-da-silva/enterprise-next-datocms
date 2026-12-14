import NotFoundDefault from "../(edge)/not-found";
import { DEFAULT_APP_LOCALE, isAppLocale, type AppLocale } from "@/constants/i18n";
import { buildNotFoundMetadata } from "@/lib/seo/build-not-found-metadata";
import type { Metadata } from "next";

type LocaleNotFoundProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: LocaleNotFoundProps): Promise<Metadata> {
  const { slug } = await params;
  const locale: AppLocale = isAppLocale(slug) ? slug : DEFAULT_APP_LOCALE;
  return buildNotFoundMetadata(locale);
}

export default NotFoundDefault;
