import { describe, expect, it } from "vitest";
import { computeCartGamification } from "./cart-gamification";

describe("computeCartGamification", () => {
  it("targets freeShipping below R$ 149 and hides multi-package notice for < 3 items", () => {
    const state = computeCartGamification(100, 2);
    expect(state.freeShippingUnlocked).toBe(false);
    expect(state.freeGiftUnlocked).toBe(false);
    expect(state.doublePointsUnlocked).toBe(false);
    expect(state.nextMilestone).toEqual({
      kind: "freeShipping",
      remainingBrl: 49,
      targetBrl: 149,
    });
    expect(state.showMultiPackageNotice).toBe(false);
  });

  it("unlocks freeShipping at R$ 149 and targets freeGift", () => {
    const state = computeCartGamification(149, 2);
    expect(state.freeShippingUnlocked).toBe(true);
    expect(state.freeGiftUnlocked).toBe(false);
    expect(state.nextMilestone).toEqual({
      kind: "freeGift",
      remainingBrl: 70,
      targetBrl: 219,
    });
  });

  it("unlocks freeGift at R$ 219 and shows multi-package notice at 3+ items", () => {
    const state = computeCartGamification(219, 3);
    expect(state.freeShippingUnlocked).toBe(true);
    expect(state.freeGiftUnlocked).toBe(true);
    expect(state.doublePointsUnlocked).toBe(false);
    expect(state.nextMilestone).toEqual({
      kind: "doublePoints",
      remainingBrl: 80,
      targetBrl: 299,
    });
    expect(state.showMultiPackageNotice).toBe(true);
  });

  it("unlocks doublePoints at R$ 299+ and caps progress at 100%", () => {
    const state = computeCartGamification(450, 4);
    expect(state.doublePointsUnlocked).toBe(true);
    expect(state.progressPercent).toBe(100);
    expect(state.nextMilestone).toBeNull();
  });
});
