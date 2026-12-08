import type { AppLocale } from "@/constants/i18n";
import { snowboardEnumLabel } from "@/lib/i18n/pdp-copy";

/**
 * Compact PLP card line: terrain · rider level (localized).
 * Returns `null` when neither attribute is set (gift card, wax, …).
 */
export function catalogCardSpecLine(
  locale: AppLocale,
  product: { terrain?: string | null; riderLevel?: string | null },
): string | null {
  const parts = [
    snowboardEnumLabel(locale, "terrain", product.terrain),
    snowboardEnumLabel(locale, "rider", product.riderLevel),
  ].filter((part): part is string => Boolean(part));
  return parts.length > 0 ? parts.join(" · ") : null;
}
