export const CART_TIER_THRESHOLDS_BRL = {
  freeShipping: 149.0,
  freeGift: 219.0,
  doublePoints: 299.0,
} as const;

export type CartGamificationState = {
  paidSubtotalBrl: number;
  paidItemCount: number;
  freeShippingUnlocked: boolean;
  freeGiftUnlocked: boolean;
  doublePointsUnlocked: boolean;
  progressPercent: number;
  nextMilestone:
    | {
        kind: "freeShipping" | "freeGift" | "doublePoints";
        remainingBrl: number;
        targetBrl: number;
      }
    | null;
  showMultiPackageNotice: boolean;
};

/**
 * Calcula metas sobre o subtotal PAGO (excluindo a linha do brinde) para evitar loops de add/remove.
 */
export function computeCartGamification(
  paidSubtotalBrl: number,
  paidItemCount: number,
): CartGamificationState {
  const safeSubtotal = Math.max(0, Number.isFinite(paidSubtotalBrl) ? paidSubtotalBrl : 0);
  const freeShippingUnlocked = safeSubtotal >= CART_TIER_THRESHOLDS_BRL.freeShipping;
  const freeGiftUnlocked = safeSubtotal >= CART_TIER_THRESHOLDS_BRL.freeGift;
  const doublePointsUnlocked = safeSubtotal >= CART_TIER_THRESHOLDS_BRL.doublePoints;

  const progressPercent = Math.min(
    100,
    Math.round((safeSubtotal / CART_TIER_THRESHOLDS_BRL.doublePoints) * 100),
  );

  let nextMilestone: CartGamificationState["nextMilestone"] = null;
  if (!freeShippingUnlocked) {
    nextMilestone = {
      kind: "freeShipping",
      remainingBrl: round2(CART_TIER_THRESHOLDS_BRL.freeShipping - safeSubtotal),
      targetBrl: CART_TIER_THRESHOLDS_BRL.freeShipping,
    };
  } else if (!freeGiftUnlocked) {
    nextMilestone = {
      kind: "freeGift",
      remainingBrl: round2(CART_TIER_THRESHOLDS_BRL.freeGift - safeSubtotal),
      targetBrl: CART_TIER_THRESHOLDS_BRL.freeGift,
    };
  } else if (!doublePointsUnlocked) {
    nextMilestone = {
      kind: "doublePoints",
      remainingBrl: round2(CART_TIER_THRESHOLDS_BRL.doublePoints - safeSubtotal),
      targetBrl: CART_TIER_THRESHOLDS_BRL.doublePoints,
    };
  }

  return {
    paidSubtotalBrl: round2(safeSubtotal),
    paidItemCount: Math.max(0, paidItemCount),
    freeShippingUnlocked,
    freeGiftUnlocked,
    doublePointsUnlocked,
    progressPercent,
    nextMilestone,
    showMultiPackageNotice: paidItemCount >= 3,
  };
}

function round2(v: number): number {
  return Math.round((v + Number.EPSILON) * 100) / 100;
}
