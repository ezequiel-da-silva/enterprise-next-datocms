/**
 * Cart reward ladder derived from `market_policy.free_shipping_threshold`.
 * Free-gift unlock uses the historical Meta 2 ratio (219/149), then rounds to the
 * nearest multiple of 5 so drawer copy stays clean (e.g. 199 → 290, not 292.26).
 */

/** Historical Meta 2 gift ÷ free-shipping ratio (R$219 / R$149). */
export const FREE_GIFT_TO_SHIPPING_RATIO = 219 / 149;

export type CartRewardTiers = {
  freeShipping: number | null;
  freeGift: number | null;
};

/**
 * Gift subtotal target from the CMS free-shipping threshold.
 * Rounds to the nearest R$5; always strictly above free shipping.
 */
export function deriveFreeGiftThreshold(freeShippingThreshold: number): number {
  const safe = Math.max(0, Number.isFinite(freeShippingThreshold) ? freeShippingThreshold : 0);
  const raw = safe * FREE_GIFT_TO_SHIPPING_RATIO;
  let rounded = Math.round(raw / 5) * 5;
  if (rounded <= safe) {
    rounded = Math.round((safe + 5) / 5) * 5;
    if (rounded <= safe) rounded = safe + 5;
  }
  return rounded;
}

export function deriveCartRewardTiers(input: {
  freeShippingThreshold: number | null;
  freeGiftEnabled: boolean;
}): CartRewardTiers {
  const fs = input.freeShippingThreshold;
  const freeShipping =
    typeof fs === "number" && Number.isFinite(fs) && fs > 0 ? fs : null;
  if (!freeShipping) {
    return { freeShipping: null, freeGift: null };
  }
  return {
    freeShipping,
    freeGift: input.freeGiftEnabled ? deriveFreeGiftThreshold(freeShipping) : null,
  };
}

export type CartGamificationState = {
  paidSubtotal: number;
  paidItemCount: number;
  freeShippingUnlocked: boolean;
  freeGiftUnlocked: boolean;
  progressPercent: number;
  nextMilestone:
    | {
        kind: "freeShipping" | "freeGift";
        remaining: number;
        target: number;
      }
    | null;
  showMultiPackageNotice: boolean;
  tiers: CartRewardTiers;
};

/**
 * Progress over paid subtotal (excluding the free-gift line) using policy-derived tiers.
 */
export function computeCartGamification(
  paidSubtotal: number,
  paidItemCount: number,
  tiers: CartRewardTiers,
): CartGamificationState {
  const safeSubtotal = Math.max(0, Number.isFinite(paidSubtotal) ? paidSubtotal : 0);
  const freeShipping = tiers.freeShipping;
  const freeGift = tiers.freeGift;

  const freeShippingUnlocked = freeShipping != null ? safeSubtotal >= freeShipping : false;
  const freeGiftUnlocked = freeGift != null ? safeSubtotal >= freeGift : false;

  const lastTarget = freeGift ?? freeShipping;
  const progressPercent =
    lastTarget != null && lastTarget > 0
      ? Math.min(100, Math.round((safeSubtotal / lastTarget) * 100))
      : 0;

  let nextMilestone: CartGamificationState["nextMilestone"] = null;
  if (freeShipping != null && !freeShippingUnlocked) {
    nextMilestone = {
      kind: "freeShipping",
      remaining: round2(freeShipping - safeSubtotal),
      target: freeShipping,
    };
  } else if (freeGift != null && !freeGiftUnlocked) {
    nextMilestone = {
      kind: "freeGift",
      remaining: round2(freeGift - safeSubtotal),
      target: freeGift,
    };
  }

  return {
    paidSubtotal: round2(safeSubtotal),
    paidItemCount: Math.max(0, paidItemCount),
    freeShippingUnlocked,
    freeGiftUnlocked,
    progressPercent,
    nextMilestone,
    showMultiPackageNotice: paidItemCount >= 3,
    tiers,
  };
}

function round2(v: number): number {
  return Math.round((v + Number.EPSILON) * 100) / 100;
}
