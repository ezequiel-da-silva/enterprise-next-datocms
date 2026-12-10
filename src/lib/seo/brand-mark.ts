import { getSiteName } from "@/lib/seo/site-config";

/**
 * Single letter for generated favicon / apple-touch when Dato has no upload.
 * Prefer `NEXT_PUBLIC_SITE_NAME` / `NEXT_PUBLIC_SITE_WORDMARK` over the demo "N".
 */
export function brandMarkLetter(): string {
  const wordmark = process.env.NEXT_PUBLIC_SITE_WORDMARK?.trim();
  const source = wordmark || getSiteName();
  const letter = source.replace(/^[^A-Za-zÀ-ÿ0-9]+/, "").charAt(0);
  return (letter || "S").toUpperCase();
}
