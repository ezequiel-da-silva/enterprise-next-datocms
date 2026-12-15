import type { AppLocale } from "@/constants/i18n";
import { notFoundCopy } from "@/lib/i18n/not-found-copy";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";

/**
 * 404 leaf metadata: absolute localized title, no canonical (must not inherit
 * layout home `/{locale}`).
 *
 * Do **not** set `robots` here — Next.js already injects
 * `<meta name="robots" content="noindex">` on `notFound()` / HTTP 404. Emitting
 * `noindex,nofollow` via the Metadata API stacks a second robots meta.
 */
export function buildNotFoundMetadata(locale: AppLocale): Metadata {
  const copy = notFoundCopy(locale);
  const meta = buildMetadata({
    title: copy.title,
    description: copy.description,
    omitCanonical: true,
    absoluteTitle: true,
    locale,
  });
  // Drop indexable default robots from buildMetadata — Next injects noindex on 404.
  const { robots, ...withoutRobots } = meta;
  void robots;
  return withoutRobots;
}
