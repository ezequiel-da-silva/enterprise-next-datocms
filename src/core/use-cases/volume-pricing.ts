export const B2B_MIN_QUANTITY = 15;

export type VolumeTier = {
  id: "standard" | "tier_10" | "tier_15" | "b2b";
  minQty: number;
  maxQty: number | null;
  discountPercent: number;
  isB2bLocked: boolean;
};

export const VOLUME_TIERS: readonly VolumeTier[] = [
  { id: "standard", minQty: 1, maxQty: 2, discountPercent: 0, isB2bLocked: false },
  { id: "tier_10", minQty: 3, maxQty: 5, discountPercent: 10, isB2bLocked: false },
  { id: "tier_15", minQty: 6, maxQty: 14, discountPercent: 15, isB2bLocked: false },
  { id: "b2b", minQty: B2B_MIN_QUANTITY, maxQty: null, discountPercent: 0, isB2bLocked: true },
] as const;

export type VolumePricingResult = {
  tier: VolumeTier;
  quantity: number;
  unitPriceOriginal: number;
  unitPriceFinal: number;
  totalPriceFinal: number;
  savingsTotal: number;
  isB2bLocked: boolean;
};

export function calculateVolumePricing(
  unitPrice: number,
  rawQuantity: number,
): VolumePricingResult {
  const quantity = Math.max(1, Math.floor(Number.isFinite(rawQuantity) ? rawQuantity : 1));
  const safeUnit = Math.max(0, Number.isFinite(unitPrice) ? unitPrice : 0);

  const tier =
    VOLUME_TIERS.find(
      (t) => quantity >= t.minQty && (t.maxQty === null || quantity <= t.maxQty),
    ) ?? VOLUME_TIERS[0];

  const multiplier = 1 - tier.discountPercent / 100;
  const unitPriceFinal = roundMoney(safeUnit * multiplier);
  const totalPriceFinal = roundMoney(unitPriceFinal * quantity);
  const savingsTotal = roundMoney(safeUnit * quantity - totalPriceFinal);

  return {
    tier,
    quantity,
    unitPriceOriginal: roundMoney(safeUnit),
    unitPriceFinal,
    totalPriceFinal,
    savingsTotal,
    isB2bLocked: tier.isB2bLocked,
  };
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
