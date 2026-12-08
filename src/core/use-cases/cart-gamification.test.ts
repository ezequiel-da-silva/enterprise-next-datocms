import { describe, expect, it } from "vitest";
import {
  computeCartGamification,
  deriveCartRewardTiers,
  deriveFreeGiftThreshold,
} from "./cart-gamification";

describe("deriveFreeGiftThreshold", () => {
  it("applies the Meta 2 ratio then rounds to the nearest R$5 (199 → 290)", () => {
    // 199 * (219/149) ≈ 292.26 → 290
    expect(deriveFreeGiftThreshold(199)).toBe(290);
  });

  it("keeps the legacy 149 → 219 pair after round-to-5", () => {
    expect(deriveFreeGiftThreshold(149)).toBe(220);
  });

  it("bumps gift above free shipping when round would land on or below it", () => {
    // Tiny threshold: ratio stays near the same ballpark; force edge via large fs with tiny gap.
    expect(deriveFreeGiftThreshold(0)).toBe(5);
    const bumped = deriveFreeGiftThreshold(1000);
    expect(bumped).toBeGreaterThan(1000);
    expect(bumped % 5).toBe(0);
  });
});

describe("deriveCartRewardTiers", () => {
  it("returns null tiers without a positive free-shipping threshold", () => {
    expect(deriveCartRewardTiers({ freeShippingThreshold: null, freeGiftEnabled: true })).toEqual({
      freeShipping: null,
      freeGift: null,
    });
    expect(deriveCartRewardTiers({ freeShippingThreshold: 0, freeGiftEnabled: true })).toEqual({
      freeShipping: null,
      freeGift: null,
    });
  });

  it("omits freeGift when the gift is not configured", () => {
    expect(deriveCartRewardTiers({ freeShippingThreshold: 199, freeGiftEnabled: false })).toEqual({
      freeShipping: 199,
      freeGift: null,
    });
  });

  it("includes rounded freeGift when enabled", () => {
    expect(deriveCartRewardTiers({ freeShippingThreshold: 199, freeGiftEnabled: true })).toEqual({
      freeShipping: 199,
      freeGift: 290,
    });
  });
});

describe("computeCartGamification", () => {
  const tiersBoth = deriveCartRewardTiers({ freeShippingThreshold: 199, freeGiftEnabled: true });

  it("targets freeShipping below the policy threshold", () => {
    const state = computeCartGamification(100, 2, tiersBoth);
    expect(state.freeShippingUnlocked).toBe(false);
    expect(state.freeGiftUnlocked).toBe(false);
    expect(state.nextMilestone).toEqual({
      kind: "freeShipping",
      remaining: 99,
      target: 199,
    });
    expect(state.showMultiPackageNotice).toBe(false);
  });

  it("unlocks freeShipping and targets the rounded gift threshold", () => {
    const state = computeCartGamification(199, 2, tiersBoth);
    expect(state.freeShippingUnlocked).toBe(true);
    expect(state.freeGiftUnlocked).toBe(false);
    expect(state.nextMilestone).toEqual({
      kind: "freeGift",
      remaining: 91,
      target: 290,
    });
  });

  it("unlocks freeGift and shows multi-package notice at 3+ items", () => {
    const state = computeCartGamification(290, 3, tiersBoth);
    expect(state.freeShippingUnlocked).toBe(true);
    expect(state.freeGiftUnlocked).toBe(true);
    expect(state.nextMilestone).toBeNull();
    expect(state.progressPercent).toBe(100);
    expect(state.showMultiPackageNotice).toBe(true);
  });

  it("shipping-only tiers never unlock a gift milestone", () => {
    const shippingOnly = deriveCartRewardTiers({
      freeShippingThreshold: 199,
      freeGiftEnabled: false,
    });
    const state = computeCartGamification(250, 1, shippingOnly);
    expect(state.freeShippingUnlocked).toBe(true);
    expect(state.freeGiftUnlocked).toBe(false);
    expect(state.nextMilestone).toBeNull();
  });
});
