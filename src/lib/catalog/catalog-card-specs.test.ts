import { describe, expect, it } from "vitest";
import { catalogCardSpecLine } from "./catalog-card-specs";

describe("catalogCardSpecLine", () => {
  it("returns null when terrain and rider level are missing", () => {
    expect(catalogCardSpecLine("en", {})).toBeNull();
    expect(catalogCardSpecLine("pt", { terrain: null, riderLevel: "" })).toBeNull();
  });

  it("joins localized terrain and rider level", () => {
    expect(
      catalogCardSpecLine("en", { terrain: "all_mountain", riderLevel: "intermediate" }),
    ).toBe("All-mountain · Intermediate");
    expect(
      catalogCardSpecLine("pt", { terrain: "all_mountain", riderLevel: "intermediate" }),
    ).toBe("All-mountain · Intermediário");
  });

  it("returns a single attribute when only one is set", () => {
    expect(catalogCardSpecLine("en", { terrain: "powder" })).toBe("Powder");
    expect(catalogCardSpecLine("en", { riderLevel: "beginner" })).toBe("Beginner");
  });
});
