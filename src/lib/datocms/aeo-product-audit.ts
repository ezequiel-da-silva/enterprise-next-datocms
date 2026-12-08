import { parseSizeChart } from "@/lib/datocms/parse-size-chart";

/**
 * Editorial AEO/GEO rules for published `product_page` records.
 *
 * Product kind (no Dato `productType` field): classify via handle + title.
 * - Explicit non-board overrides (gift card, ski wax, …) → skip snowboard specs / size_chart.
 * - Board signals (`snowboard`, `prancha`, …) → require specs + size_chart.
 * - Default → `non_board` (avoids false positives on accessories).
 * Extend `AEO_NON_BOARD_HANDLES` / `AEO_NON_BOARD_HANDLE_RE` when new accessory SKUs appear.
 */

/** Dato site locales used on `product_page` localized fields. */
export type AeoAuditLocale = "en" | "pt_BR" | "es";

export const AEO_AUDIT_LOCALES: readonly AeoAuditLocale[] = ["en", "pt_BR", "es"] as const;

/** Minimum trim length for a citável PDP description (AEO/GEO). */
export const AEO_MIN_DESCRIPTION_CHARS = 40;

export type AeoProductKind = "board" | "non_board";

/** Exact Shopify handles that never need snowboard specs / size_chart. */
export const AEO_NON_BOARD_HANDLES: ReadonlySet<string> = new Set(["gift-card"]);

/** Handle patterns for accessories / non-board SKUs (extensible). */
export const AEO_NON_BOARD_HANDLE_RE = /ski-wax|gift-?card/i;

/** Handle or title signals that the SKU is a snowboard / prancha. */
export const AEO_BOARD_SIGNAL_RE = /snowboard|prancha|snow\s*board/i;

export type AeoFinding = {
  severity: "error" | "warning";
  code: string;
  locale?: AeoAuditLocale;
  message: string;
};

export type AeoProductLocaleSlice = {
  title?: string | null;
  description?: string | null;
  coreMaterial?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  questions: { question?: string | null; answer?: string | null }[];
};

export type AeoProductAuditInput = {
  handle: string;
  recordId: string;
  profile?: string | null;
  flex?: number | null;
  terrain?: string | null;
  riderLevel?: string | null;
  sizeChart: unknown;
  baseImage?: { url?: string | null; alt?: string | null } | null;
  byLocale: Record<AeoAuditLocale, AeoProductLocaleSlice>;
};

function trimText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeHandle(handle: string): string {
  return handle.trim().toLowerCase();
}

/**
 * Board vs accessory/digital SKU. Prefer extending overrides over inventing Dato fields.
 * Uses `en` title when present (caller may pass any locale title).
 */
export function classifyAeoProductKind(input: {
  handle: string;
  title?: string | null;
}): AeoProductKind {
  const handle = normalizeHandle(input.handle);
  if (!handle) return "non_board";
  if (AEO_NON_BOARD_HANDLES.has(handle) || AEO_NON_BOARD_HANDLE_RE.test(handle)) {
    return "non_board";
  }
  const haystack = `${handle} ${trimText(input.title)}`;
  if (AEO_BOARD_SIGNAL_RE.test(haystack)) return "board";
  return "non_board";
}

function hasCompleteQaPair(questions: AeoProductLocaleSlice["questions"]): boolean {
  return questions.some((q) => trimText(q.question).length > 0 && trimText(q.answer).length > 0);
}

function hasSemanticSpecRow(input: AeoProductAuditInput): boolean {
  return Boolean(
    trimText(input.profile) ||
      (input.flex !== null && input.flex !== undefined && Number.isInteger(input.flex)) ||
      trimText(input.terrain) ||
      trimText(input.riderLevel),
  );
}

/**
 * Pure editorial AEO/GEO checks for a published `product_page` snapshot.
 * No I/O — safe for unit tests and the CDA audit runner.
 */
export function auditProductAeo(input: AeoProductAuditInput): AeoFinding[] {
  const findings: AeoFinding[] = [];
  const kind = classifyAeoProductKind({
    handle: input.handle,
    title: input.byLocale.en?.title ?? null,
  });
  const sizeRows = parseSizeChart(input.sizeChart);
  const hasSizeGuide = sizeRows.length > 0;
  const hasSpecsGate =
    Boolean(trimText(input.profile)) &&
    input.flex !== null &&
    input.flex !== undefined &&
    Number.isInteger(input.flex) &&
    Boolean(trimText(input.terrain)) &&
    Boolean(trimText(input.riderLevel));

  if (kind === "board") {
    if (!hasSpecsGate) {
      findings.push({
        severity: "error",
        code: "specs_missing",
        message:
          "Missing required snowboard specs (profile, flex, terrain, and/or rider_level) — publish gates / semantic HTML.",
      });
    }

    if (!hasSizeGuide) {
      findings.push({
        severity: "error",
        code: "size_chart_invalid",
        message: "size_chart is empty or not parseable into size-guide rows (no semantic <table>).",
      });
    }

    const baseUrl = trimText(input.baseImage?.url);
    const hasBaseImage = Boolean(baseUrl);
    if (hasBaseImage && !hasSemanticSpecRow(input) && !hasSizeGuide) {
      findings.push({
        severity: "error",
        code: "image_only_facts",
        message:
          "base_image is set but there are no semantic specs or size-guide rows (image-only product facts).",
      });
    }
  }

  const hasBaseImage = Boolean(trimText(input.baseImage?.url));
  if (hasBaseImage && !trimText(input.baseImage?.alt)) {
    findings.push({
      severity: "warning",
      code: "base_image_alt",
      message: "base_image is set without alt text.",
    });
  }

  for (const locale of AEO_AUDIT_LOCALES) {
    const slice = input.byLocale[locale];
    const description = trimText(slice?.description);
    if (description.length < AEO_MIN_DESCRIPTION_CHARS) {
      findings.push({
        severity: "error",
        code: "description_thin",
        locale,
        message: `description is shorter than ${AEO_MIN_DESCRIPTION_CHARS} characters (not citável for answer engines).`,
      });
    }

    if (!hasCompleteQaPair(slice?.questions ?? [])) {
      findings.push({
        severity: "warning",
        code: "faq_missing",
        locale,
        message: "No complete product_question pair (question + answer) for this locale.",
      });
    }

    const seoTitle = trimText(slice?.seoTitle);
    const seoDescription = trimText(slice?.seoDescription);
    if (!seoTitle || !seoDescription) {
      findings.push({
        severity: "warning",
        code: "seo_incomplete",
        locale,
        message: "SEO title and/or description is empty for this locale.",
      });
    }

    if (!trimText(slice?.coreMaterial)) {
      findings.push({
        severity: "warning",
        code: "core_material_empty",
        locale,
        message: "core_material is empty for this locale.",
      });
    }
  }

  return findings;
}

export function summarizeAeoFindings(findings: AeoFinding[]): { errors: number; warnings: number } {
  let errors = 0;
  let warnings = 0;
  for (const finding of findings) {
    if (finding.severity === "error") errors += 1;
    else warnings += 1;
  }
  return { errors, warnings };
}
