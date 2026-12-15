import type { Metadata } from "next";

/**
 * Soft-unavailable metadata for **HTTP 200** shells that do **not** call
 * `notFound()`. Uses a string title (layout `%s · siteName` template) and
 * explicit `noindex,nofollow`.
 *
 * Paths that end in `notFound()` must use {@link buildNotFoundMetadata}
 * instead — absolute localized title and no Metadata `robots` (Next already
 * injects a single `noindex` on 404).
 */
export function buildUnavailableMetadata(title: string): Metadata {
  return {
    title,
    robots: { index: false, follow: false },
    /** Replace any parent `alternates.canonical` (e.g. layout home). */
    alternates: {},
  };
}
