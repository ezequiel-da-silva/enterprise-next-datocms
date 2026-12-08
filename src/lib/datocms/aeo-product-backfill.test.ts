import { describe, expect, it } from "vitest";
import { AEO_MIN_DESCRIPTION_CHARS, type AeoProductAuditInput } from "./aeo-product-audit";
import { aeoBackfillPlanIsEmpty, proposeAeoBackfill } from "./aeo-product-backfill";

const SIZE_CHART = [
  { length: 154, riderWeightKg: "50-70", waistWidthMm: 248 },
  { length: 158, riderWeightKg: "60-80", waistWidthMm: 252 },
];

function okLocale(title: string) {
  return {
    title,
    description: "x".repeat(AEO_MIN_DESCRIPTION_CHARS),
    coreMaterial: "Poplar",
    seoTitle: "SEO title long enough",
    seoDescription: "SEO description long enough for validators.",
    questions: [{ question: "Q?", answer: "A." }],
  };
}

function completeBoard(): AeoProductAuditInput {
  return {
    handle: "the-hydrogen-snowboard",
    recordId: "1",
    profile: "hybrid",
    flex: 6,
    terrain: "all_mountain",
    riderLevel: "intermediate",
    sizeChart: SIZE_CHART,
    baseImage: { url: "https://example.com/a.jpg", alt: "Board" },
    byLocale: {
      en: okLocale("Hydrogen"),
      pt_BR: okLocale("Hydrogen"),
      es: okLocale("Hydrogen"),
    },
  };
}

describe("proposeAeoBackfill", () => {
  it("returns an empty plan for a complete board", () => {
    const plan = proposeAeoBackfill(completeBoard());
    expect(aeoBackfillPlanIsEmpty(plan)).toBe(true);
  });

  it("fills thin descriptions and board specs without touching valid SEO when present", () => {
    const plan = proposeAeoBackfill({
      ...completeBoard(),
      handle: "the-minimal-snowboard",
      profile: null,
      flex: null,
      terrain: null,
      riderLevel: null,
      sizeChart: null,
      byLocale: {
        en: { ...okLocale("Minimal"), description: "short", seoTitle: "Keep", seoDescription: "Keep me too." },
        pt_BR: { ...okLocale("Minimal"), description: "curto" },
        es: { ...okLocale("Minimal"), description: "corto" },
      },
    });
    expect(plan.kind).toBe("board");
    expect(plan.description?.en?.length).toBeGreaterThanOrEqual(AEO_MIN_DESCRIPTION_CHARS);
    expect(plan.specs?.profile).toBeTruthy();
    expect(plan.sizeChart?.length).toBeGreaterThan(0);
    expect(plan.seo?.en).toBeUndefined();
    expect(plan.changes).toContain("description[en]");
    expect(plan.changes).toContain("specs");
  });

  it("fills gift-card copy plus publish-gate stubs (required snowboard fields)", () => {
    const plan = proposeAeoBackfill({
      handle: "gift-card",
      recordId: "2",
      sizeChart: null,
      byLocale: {
        en: {
          title: "Gift Card",
          description: "",
          coreMaterial: "",
          seoTitle: "",
          seoDescription: "",
          questions: [],
        },
        pt_BR: {
          title: "Cartão",
          description: "",
          coreMaterial: "",
          seoTitle: "",
          seoDescription: "",
          questions: [],
        },
        es: {
          title: "Tarjeta",
          description: "",
          coreMaterial: "",
          seoTitle: "",
          seoDescription: "",
          questions: [],
        },
      },
    });
    expect(plan.kind).toBe("non_board");
    expect(plan.specs).toEqual({
      profile: "flat",
      flex: 1,
      terrain: "all_mountain",
      riderLevel: "beginner",
    });
    expect(plan.sizeChart?.length).toBeGreaterThan(0);
    expect(plan.changes).toContain("specs(publish_gate)");
    expect(plan.description?.en).toMatch(/gift card/i);
    expect(plan.faq).toBeTruthy();
    expect(plan.seo?.en?.title.length).toBeLessThanOrEqual(60);
  });

  it("does not duplicate | Snowboard in seo.title when the name already contains Snowboard", () => {
    const plan = proposeAeoBackfill({
      ...completeBoard(),
      handle: "the-minimal-snowboard",
      byLocale: {
        en: { ...okLocale("The Minimal Snowboard"), seoTitle: "", seoDescription: "" },
        pt_BR: { ...okLocale("The Minimal Snowboard"), seoTitle: "", seoDescription: "" },
        es: { ...okLocale("The Minimal Snowboard"), seoTitle: "", seoDescription: "" },
      },
    });
    expect(plan.seo?.en?.title).toBe("The Minimal Snowboard");
    expect(plan.seo?.en?.title).not.toMatch(/\|\s*Snowboard/i);
  });

  it("is idempotent when descriptions already meet the minimum", () => {
    const once = proposeAeoBackfill({
      ...completeBoard(),
      byLocale: {
        en: { ...okLocale("Hydrogen"), description: "short" },
        pt_BR: okLocale("Hydrogen"),
        es: okLocale("Hydrogen"),
      },
    });
    expect(once.description?.en).toBeTruthy();
    const after = proposeAeoBackfill({
      ...completeBoard(),
      byLocale: {
        en: { ...okLocale("Hydrogen"), description: once.description!.en! },
        pt_BR: okLocale("Hydrogen"),
        es: okLocale("Hydrogen"),
      },
    });
    expect(after.description).toBeUndefined();
  });
});
