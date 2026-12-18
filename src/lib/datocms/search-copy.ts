import type { AppLocale } from "@/constants/i18n";
import { stripStega } from "react-datocms/stega";

/** Product-first lead / placeholder when CMS still has editorial-only framing. */
export const PRODUCT_SEARCH_LEAD: Record<AppLocale, string> = {
  en: "Search products, collections or articles",
  pt: "Busque produtos, coleções ou artigos",
  es: "Busca productos, colecciones o artículos",
};

/** Flatten DAST / Structured Text document text for legacy-copy checks. */
export function plainTextFromStructuredDocument(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return stripStega(value);
  if (typeof value !== "object") return "";
  const node = value as { value?: unknown; children?: unknown[]; document?: unknown };
  if (typeof node.value === "string") return stripStega(node.value);
  if (node.document) return plainTextFromStructuredDocument(node.document);
  if (!Array.isArray(node.children)) return "";
  return node.children.map(plainTextFromStructuredDocument).join(" ").replace(/\s+/g, " ").trim();
}

/** True when CMS copy is still pages/articles/authors-only (stega-safe). */
export function isLegacyEditorialSearchCopy(text: string): boolean {
  const value = stripStega(text).trim();
  if (!value) return false;
  if (/produto|product|colec|collection/i.test(value)) return false;
  return /p[aá]ginas?.*autor|pages?.*authors?|p[aá]ginas?.*artigos?|search pages/i.test(value);
}

/** Prefer CMS copy unless empty or legacy editorial framing. */
export function resolveProductSearchCopy(locale: AppLocale, cmsText: string | null | undefined): string {
  const product = PRODUCT_SEARCH_LEAD[locale];
  const raw = typeof cmsText === "string" ? cmsText : "";
  if (!stripStega(raw).trim() || isLegacyEditorialSearchCopy(raw)) return product;
  return raw.trim() || product;
}

/**
 * When Search section `intro` is still editorial-only, skip ST and use product lead.
 * Returns null when the CMS intro should render as Structured Text.
 */
export function resolveSearchIntroLead(
  locale: AppLocale,
  introValue: unknown,
): string | null {
  const plain = plainTextFromStructuredDocument(introValue);
  if (!plain) return null;
  if (!isLegacyEditorialSearchCopy(plain)) return null;
  return PRODUCT_SEARCH_LEAD[locale];
}
