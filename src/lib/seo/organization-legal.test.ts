import { describe, expect, it } from "vitest";
import {
  organizationLegalFromGlobalSetting,
  organizationLegalHasVisibleFields,
  parseSameAsLines,
} from "@/lib/seo/organization-legal";

describe("parseSameAsLines", () => {
  it("keeps safe unique URLs and drops junk", () => {
    expect(
      parseSameAsLines("https://instagram.com/acme\n\njavascript:alert(1)\nhttps://instagram.com/acme"),
    ).toEqual(["https://instagram.com/acme"]);
  });
});

describe("organizationLegalFromGlobalSetting", () => {
  it("omits empty fields and never invents taxId", () => {
    expect(organizationLegalFromGlobalSetting(null)).toEqual({
      legalName: undefined,
      taxId: undefined,
      address: undefined,
      supportEmail: undefined,
      supportPhone: undefined,
      sameAs: [],
    });
    expect(
      organizationLegalFromGlobalSetting({
        legalName: "  Acme Ltda  ",
        taxId: "  ",
        address: null,
        supportEmail: "help@acme.test",
        supportPhone: null,
        sameAs: "https://x.com/acme",
      }),
    ).toEqual({
      legalName: "Acme Ltda",
      taxId: undefined,
      address: undefined,
      supportEmail: "help@acme.test",
      supportPhone: undefined,
      sameAs: ["https://x.com/acme"],
    });
  });

  it("detects visible footer fields", () => {
    expect(organizationLegalHasVisibleFields({ sameAs: [] })).toBe(false);
    expect(organizationLegalHasVisibleFields({ legalName: "Acme", sameAs: [] })).toBe(true);
  });
});