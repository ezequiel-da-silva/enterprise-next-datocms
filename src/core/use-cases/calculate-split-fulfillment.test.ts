import { describe, expect, it } from "vitest";
import {
  calculateSplitFulfillment,
  MAX_IDENTICAL_UNITS_PER_BOX,
  REMESSA_CONFORME_LIMIT_USD,
} from "./calculate-split-fulfillment";

describe("calculateSplitFulfillment", () => {
  it("returns requiresSplit=false when there are no dropshipping items", () => {
    const plan = calculateSplitFulfillment([
      { sku: "LOCAL-1", title: "Local Board", quantity: 5, cogsUsd: 40, isDropshipping: false },
    ]);
    expect(plan.requiresSplit).toBe(false);
    expect(plan.boxes).toHaveLength(0);
    expect(plan.erpNote).toBe("");
  });

  it("returns requiresSplit=false at exact US$ 50 limit with <= 3 identical units", () => {
    const plan = calculateSplitFulfillment([
      { sku: "DS-A", title: "Wax", quantity: 2, cogsUsd: 25, isDropshipping: true },
    ]);
    expect(plan.requiresSplit).toBe(false);
    expect(plan.totalDropshipCogsUsd).toBe(50);
    expect(plan.boxes).toHaveLength(0);
  });

  it("splits into minimum boxes when total COGS exceeds US$ 50", () => {
    const plan = calculateSplitFulfillment([
      { sku: "DS-A", title: "Goggles", quantity: 2, cogsUsd: 30, isDropshipping: true },
      { sku: "DS-B", title: "Gloves", quantity: 2, cogsUsd: 18, isDropshipping: true },
    ]);
    expect(plan.requiresSplit).toBe(true);
    expect(plan.totalDropshipCogsUsd).toBe(96);
    expect(plan.boxes).toHaveLength(2);
    for (const box of plan.boxes) {
      expect(box.totalCogsUsd).toBeLessThanOrEqual(REMESSA_CONFORME_LIMIT_USD);
    }
    expect(plan.erpNote).toContain("[SPLIT FULFILLMENT - REMESSA CONFORME]");
    expect(plan.erpNote).toContain("Pacotes: 2");
  });

  it("splits when identical SKU quantity exceeds 3 even if total COGS <= US$ 50", () => {
    const plan = calculateSplitFulfillment([
      { sku: "DS-SOCK", title: "Thermal Socks", quantity: 7, cogsUsd: 5, isDropshipping: true },
    ]);
    expect(plan.requiresSplit).toBe(true);
    expect(plan.totalDropshipCogsUsd).toBe(35);
    expect(plan.maxIdenticalSkuQuantity).toBe(7);
    expect(plan.boxes).toHaveLength(3);
    for (const box of plan.boxes) {
      expect(box.items[0]?.quantity).toBeLessThanOrEqual(MAX_IDENTICAL_UNITS_PER_BOX);
    }
  });

  it("ignores local-stock items while splitting dropshipping items", () => {
    const plan = calculateSplitFulfillment([
      { sku: "LOCAL-BIG", title: "Local Deck", quantity: 4, cogsUsd: 80, isDropshipping: false },
      { sku: "DS-CAP", title: "Beanie", quantity: 4, cogsUsd: 8, isDropshipping: true },
    ]);
    expect(plan.requiresSplit).toBe(true);
    expect(plan.totalDropshipCogsUsd).toBe(32);
    expect(plan.boxes).toHaveLength(2);
  });
});
