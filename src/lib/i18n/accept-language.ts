import { DEFAULT_APP_LOCALE, type AppLocale } from "@/constants/i18n";

/**
 * Picks an app locale from `Accept-Language` (quality-ordered).
 * `pt` / `pt-*` → pt, `es` / `es-*` → es, otherwise {@link DEFAULT_APP_LOCALE}.
 */
export function localeFromAcceptLanguage(header: string | null | undefined): AppLocale {
  if (!header?.trim()) return DEFAULT_APP_LOCALE;

  const parts = header.split(",").map((raw) => {
    const [tagPart, ...params] = raw.trim().split(";");
    const tag = (tagPart ?? "").trim().toLowerCase();
    let q = 1;
    for (const param of params) {
      const [key, value] = param.trim().split("=");
      if (key === "q" && value) {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) q = parsed;
      }
    }
    return { tag, q };
  });

  parts.sort((a, b) => b.q - a.q);

  for (const { tag, q } of parts) {
    if (!tag || q <= 0) continue;
    const primary = tag.split("-")[0];
    if (primary === "pt") return "pt";
    if (primary === "es") return "es";
    if (primary === "en") return "en";
  }

  return DEFAULT_APP_LOCALE;
}
