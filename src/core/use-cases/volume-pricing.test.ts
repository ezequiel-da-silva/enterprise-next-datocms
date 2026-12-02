import { describe, expect, it } from "vitest";
import { B2B_MIN_QUANTITY, calculateVolumePricing } from "./volume-pricing";

describe("calculateVolumePricing", () => {
  it("applies 0% discount for 1–2 units", () => {
    const res = calculateVolumePricing(100, 2);
    expect(res.tier.id).toBe("standard");
    expect(res.tier.discountPercent).toBe(0);
    expect(res.unitPriceFinal).toBe(100);
    expect(res.totalPriceFinal).toBe(200);
    expect(res.savingsTotal).toBe(0);
    expect(res.isB2bLocked).toBe(false);
  });

  it("applies 10% OFF for 3–5 units", () => {
    const res = calculateVolumePricing(100, 3);
    expect(res.tier.id).toBe("tier_10");
    expect(res.tier.discountPercent).toBe(10);
    expect(res.unitPriceFinal).toBe(90);
    expect(res.totalPriceFinal).toBe(270);
    expect(res.savingsTotal).toBe(30);
    expect(res.isB2bLocked).toBe(false);
  });

  it("applies 15% OFF for 6–14 units", () => {
    const res = calculateVolumePricing(200, 14);
    expect(res.tier.id).toBe("tier_15");
    expect(res.tier.discountPercent).toBe(15);
    expect(res.unitPriceFinal).toBe(170);
    expect(res.totalPriceFinal).toBe(2380);
    expect(res.savingsTotal).toBe(420);
    expect(res.isB2bLocked).toBe(false);
  });

  it("locks checkout to B2B WhatsApp quote at 15+ units", () => {
    const res = calculateVolumePricing(150, B2B_MIN_QUANTITY);
    expect(res.tier.id).toBe("b2b");
    expect(res.isB2bLocked).toBe(true);
  });

  it("clamps invalid or < 1 quantities to 1", () => {
    const res = calculateVolumePricing(50, 0);
    expect(res.quantity).toBe(1);
    expect(res.totalPriceFinal).toBe(50);
  });
});
