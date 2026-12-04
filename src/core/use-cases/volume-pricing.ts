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

/**
 * Same as `calculateVolumePricing`, but when the WhatsApp B2B channel is not configured
 * (`b2bEnabled: false`) quantities of 15+ are ordinary retail orders priced like `tier_15`
 * instead of being locked behind a quote.
 */
export function resolveVolumePricing(
  unitPrice: number,
  rawQuantity: number,
  options: { b2bEnabled: boolean },
): VolumePricingResult {
  const base = calculateVolumePricing(unitPrice, rawQuantity);
  if (options.b2bEnabled || !base.isB2bLocked) return base;

  const retailTier = VOLUME_TIERS.find((t) => t.id === "tier_15") ?? VOLUME_TIERS[VOLUME_TIERS.length - 1];
  const multiplier = 1 - retailTier.discountPercent / 100;
  const unitPriceFinal = roundMoney(base.unitPriceOriginal * multiplier);
  const totalPriceFinal = roundMoney(unitPriceFinal * base.quantity);
  return {
    ...base,
    tier: retailTier,
    unitPriceFinal,
    totalPriceFinal,
    savingsTotal: roundMoney(base.unitPriceOriginal * base.quantity - totalPriceFinal),
    isB2bLocked: false,
  };
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
