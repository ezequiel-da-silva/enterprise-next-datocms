import type { AppLocale } from "@/constants/i18n";
import { notFoundCopy } from "@/lib/i18n/not-found-copy";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";

/**
 * 404 leaf metadata: absolute localized title, single `noindex,nofollow`,
 * no canonical (must not inherit layout home `/{locale}`).
 */
export function buildNotFoundMetadata(locale: AppLocale): Metadata {
  const copy = notFoundCopy(locale);
  return buildMetadata({
    title: copy.title,
    description: copy.description,
    noIndex: true,
    omitCanonical: true,
    absoluteTitle: true,
    locale,
  });
}
