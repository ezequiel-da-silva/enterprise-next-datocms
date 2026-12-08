import { describe, expect, it } from "vitest";
import {
  AEO_MIN_DESCRIPTION_CHARS,
  auditProductAeo,
  classifyAeoProductKind,
  summarizeAeoFindings,
  type AeoProductAuditInput,
  type AeoProductLocaleSlice,
} from "./aeo-product-audit";

const SIZE_CHART = [
  { length: 154, riderWeightKg: "50-70", waistWidthMm: 248 },
  { length: 158, riderWeightKg: "60-80", waistWidthMm: 252 },
];

function localeSlice(overrides: Partial<AeoProductLocaleSlice> = {}): AeoProductLocaleSlice {
  const description = "x".repeat(AEO_MIN_DESCRIPTION_CHARS);
  return {
    title: "The Hydrogen Snowboard",
    description,
    coreMaterial: "Poplar",
    seoTitle: "Hydrogen Snowboard",
    seoDescription: "All-mountain board for intermediate riders.",
    questions: [{ question: "Who is it for?", answer: "Intermediate all-mountain riders." }],
    ...overrides,
  };
}

function completeProduct(overrides: Partial<AeoProductAuditInput> = {}): AeoProductAuditInput {
  return {
    handle: "the-hydrogen-snowboard",
    recordId: "rec1",
    profile: "camber",
    flex: 6,
    terrain: "all_mountain",
    riderLevel: "intermediate",
    sizeChart: SIZE_CHART,
    baseImage: { url: "https://www.datocms-assets.com/x.jpg", alt: "Hydrogen board" },
    byLocale: {
      en: localeSlice(),
      pt_BR: localeSlice({
        title: "Prancha Hydrogen",
        seoTitle: "Prancha Hydrogen",
        seoDescription: "Prancha all-mountain intermediária.",
        questions: [{ question: "Para quem?", answer: "Riders intermediários." }],
      }),
      es: localeSlice({
        title: "Tabla Hydrogen",
        seoTitle: "Tabla Hydrogen",
        seoDescription: "Tabla all-mountain intermedia.",
        questions: [{ question: "¿Para quién?", answer: "Riders intermedios." }],
      }),
    },
    ...overrides,
  };
}

function accessoryLocales(
  overrides: Partial<AeoProductLocaleSlice> = {},
): Record<"en" | "pt_BR" | "es", AeoProductLocaleSlice> {
  const base = localeSlice({
    title: "Gift Card",
    coreMaterial: "n/a",
    ...overrides,
  });
  return { en: base, pt_BR: { ...base }, es: { ...base } };
}

describe("classifyAeoProductKind", () => {
  it("classifies snowboard handles/titles as board", () => {
    expect(classifyAeoProductKind({ handle: "the-complete-snowboard" })).toBe("board");
    expect(classifyAeoProductKind({ handle: "deck-x", title: "Prancha X" })).toBe("board");
  });

  it("classifies explicit non-board overrides", () => {
    expect(classifyAeoProductKind({ handle: "gift-card" })).toBe("non_board");
    expect(classifyAeoProductKind({ handle: "selling-plans-ski-wax" })).toBe("non_board");
  });

  it("defaults unknown accessories to non_board", () => {
    expect(classifyAeoProductKind({ handle: "random-accessory", title: "Socks" })).toBe("non_board");
  });
});

describe("auditProductAeo", () => {
  it("passes a complete product with no findings", () => {
    const findings = auditProductAeo(completeProduct());
    expect(findings).toEqual([]);
    expect(summarizeAeoFindings(findings)).toEqual({ errors: 0, warnings: 0 });
  });

  it("errors when board specs and size chart are missing (image-only facts)", () => {
    const findings = auditProductAeo(
      completeProduct({
        profile: null,
        flex: null,
        terrain: "",
        riderLevel: null,
        sizeChart: null,
        baseImage: { url: "https://www.datocms-assets.com/board.jpg", alt: "Board" },
        byLocale: {
          en: localeSlice(),
          pt_BR: localeSlice(),
          es: localeSlice(),
        },
      }),
    );
    const codes = findings.filter((f) => f.severity === "error").map((f) => f.code);
    expect(codes).toContain("specs_missing");
    expect(codes).toContain("size_chart_invalid");
    expect(codes).toContain("image_only_facts");
  });

  it("skips snowboard gates for non-board SKUs but keeps universal AEO checks", () => {
    const findings = auditProductAeo(
      completeProduct({
        handle: "gift-card",
        profile: null,
        flex: null,
        terrain: null,
        riderLevel: null,
        sizeChart: null,
        baseImage: { url: "https://www.datocms-assets.com/gift.jpg", alt: "  " },
        byLocale: accessoryLocales({
          description: "short",
          seoTitle: "",
          seoDescription: null,
          questions: [],
        }),
      }),
    );
    const codes = findings.map((f) => f.code);
    expect(codes).not.toContain("specs_missing");
    expect(codes).not.toContain("size_chart_invalid");
    expect(codes).not.toContain("image_only_facts");
    expect(codes).toContain("description_thin");
    expect(codes).toContain("seo_incomplete");
    expect(codes).toContain("base_image_alt");
    expect(codes).toContain("faq_missing");
  });

  it("skips board gates for ski-wax handles with empty specs", () => {
    const findings = auditProductAeo(
      completeProduct({
        handle: "selling-plans-ski-wax",
        profile: null,
        flex: null,
        terrain: null,
        riderLevel: null,
        sizeChart: [],
        byLocale: accessoryLocales({ title: "Ski Wax" }),
      }),
    );
    expect(findings.some((f) => f.code === "specs_missing" || f.code === "size_chart_invalid")).toBe(
      false,
    );
  });

  it("errors on thin description per locale", () => {
    const findings = auditProductAeo(
      completeProduct({
        byLocale: {
          en: localeSlice({ description: "Too short" }),
          pt_BR: localeSlice(),
          es: localeSlice(),
        },
      }),
    );
    const thin = findings.filter((f) => f.code === "description_thin");
    expect(thin).toHaveLength(1);
    expect(thin[0]?.severity).toBe("error");
    expect(thin[0]?.locale).toBe("en");
  });

  it("warns on missing FAQ, empty alt, and incomplete SEO without hard errors", () => {
    const findings = auditProductAeo(
      completeProduct({
        baseImage: { url: "https://www.datocms-assets.com/board.jpg", alt: "  " },
        byLocale: {
          en: localeSlice({
            questions: [{ question: "Only Q?", answer: "" }],
            seoTitle: "",
            seoDescription: null,
            coreMaterial: "",
          }),
          pt_BR: localeSlice(),
          es: localeSlice(),
        },
      }),
    );
    expect(findings.every((f) => f.severity === "warning")).toBe(true);
    const codes = findings.map((f) => f.code);
    expect(codes).toContain("faq_missing");
    expect(codes).toContain("seo_incomplete");
    expect(codes).toContain("base_image_alt");
    expect(codes).toContain("core_material_empty");
    expect(summarizeAeoFindings(findings).errors).toBe(0);
    expect(summarizeAeoFindings(findings).warnings).toBeGreaterThan(0);
  });

  it("treats corrupt size_chart JSON as size_chart_invalid for boards", () => {
    const findings = auditProductAeo(completeProduct({ sizeChart: "{not-json" }));
    expect(findings.some((f) => f.code === "size_chart_invalid" && f.severity === "error")).toBe(
      true,
    );
  });
});
