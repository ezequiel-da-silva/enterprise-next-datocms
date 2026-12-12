import type { Metadata } from "next";

/**
 * Metadata when CMS fetch fails or record is missing.
 * Never invent a canonical. Title only — robots come from the leaf `not-found`
 * generateMetadata (or Next’s 404 inject) so we do not emit a second `<meta name="robots">`.
 */
export function buildUnavailableMetadata(title: string): Metadata {
  return {
    title,
  };
}
