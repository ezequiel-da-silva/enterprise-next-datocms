import { describe, expect, it } from "vitest";
import { buildVolumeCards } from "./pdp-volume-b2b-selector";

describe("buildVolumeCards", () => {
  it("omits retail % OFF badges by default (honesty gate)", () => {
    const cards = buildVolumeCards("pt", 3, true);
    expect(cards.find((c) => c.id === "tier_10")?.badge).toBeNull();
    expect(cards.find((c) => c.id === "tier_15")?.badge).toBeNull();
    expect(cards.find((c) => c.id === "b2b")?.badge).toBe("B2B");
  });

  it("shows retail % OFF badges when showDiscountBadges is true", () => {
    const cards = buildVolumeCards("en", 6, true, true);
    expect(cards.find((c) => c.id === "tier_10")?.badge).toBe("10% OFF");
    expect(cards.find((c) => c.id === "tier_15")?.badge).toBe("15% OFF");
  });

  it("keeps qty labels when badges are hidden", () => {
    const cards = buildVolumeCards("pt", 1, false, false);
    expect(cards.map((c) => c.id)).toEqual(["standard", "tier_10", "tier_15"]);
    expect(cards.every((c) => c.label.length > 0)).toBe(true);
  });
});
