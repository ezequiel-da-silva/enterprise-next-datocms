"use client";

import { Button } from "@/components/atoms/button";
import type { AppLocale } from "@/constants/i18n";
import {
  B2B_MIN_QUANTITY,
  VOLUME_TIERS,
  type VolumePricingResult,
} from "@/core/use-cases/volume-pricing";
import { formatStorefrontMoney } from "@/lib/shopify/format-money";
import { cn } from "@/lib/cn";

type LocaleText = Record<AppLocale, string>;

const SECTION_LABEL: LocaleText = {
  en: "Volume discount selector",
  pt: "Desconto progressivo por volume",
  es: "Descuento progresivo por volumen",
};

const UNITS: LocaleText = { en: "units", pt: "un", es: "uds" };
const UNIT_SHORT: LocaleText = { en: "unit", pt: "un", es: "ud" };

const B2B_CARD: LocaleText = {
  en: "15+ (B2B Bulk)",
  pt: "15+ (Lote B2B)",
  es: "15+ (Mayorista)",
};

const B2B_NOTE: LocaleText = {
  en: "Orders of 15+ units qualify for custom B2B wholesale pricing.",
  pt: "Pedidos a partir de 15 unidades seguem tabela atacado/B2B com condição personalizada.",
  es: "Pedidos desde 15 unidades aplican a tarifa mayorista B2B personalizada.",
};

const B2B_CTA: LocaleText = {
  en: "Request Bulk Quote (WhatsApp)",
  pt: "Solicitar Cotação de Lote (WhatsApp)",
  es: "Solicitar Cotización de Lote (WhatsApp)",
};

type VolumeCard = {
  id: string;
  /** Quantity applied when the card is chosen. */
  qty: number;
  label: string;
  badge: string | null;
  selected: boolean;
};

function rangeLabel(locale: AppLocale, min: number, max: number | null): string {
  const suffix = UNITS[locale];
  if (max === null) return `${min}+ ${suffix}`;
  if (min === max) return `${min} ${suffix}`;
  return `${min}–${max} ${suffix}`;
}

/** Cards for the volume ladder. Without B2B the last retail tier is open-ended (`6+`). */
export function buildVolumeCards(
  locale: AppLocale,
  quantity: number,
  b2bEnabled: boolean,
  /** When false (default for honesty), retail "% OFF" badges are omitted until Admin discounts are live. */
  showDiscountBadges = false,
): VolumeCard[] {
  const retail = VOLUME_TIERS.filter((tier) => tier.id !== "b2b");
  const cards: VolumeCard[] = retail.map((tier, index) => {
    const isLastRetail = index === retail.length - 1;
    const max = isLastRetail && !b2bEnabled ? null : tier.maxQty;
    const upper = max ?? Number.POSITIVE_INFINITY;
    return {
      id: tier.id,
      qty: tier.minQty,
      label: rangeLabel(locale, tier.minQty, max),
      badge:
        showDiscountBadges && tier.discountPercent > 0 ? `${tier.discountPercent}% OFF` : null,
      selected: quantity >= tier.minQty && quantity <= upper,
    };
  });
  if (b2bEnabled) {
    cards.push({
      id: "b2b",
      qty: B2B_MIN_QUANTITY,
      label: B2B_CARD[locale],
      badge: "B2B",
      selected: quantity >= B2B_MIN_QUANTITY,
    });
  }
  return cards;
}

export function buildB2bWhatsappHref(args: {
  locale: AppLocale;
  phone: string;
  productTitle: string;
  sku: string;
  quantity: number;
}): string {
  const { locale, phone, productTitle, sku, quantity } = args;
  const message =
    locale === "pt"
      ? `Olá! Gostaria de solicitar cotação de lote B2B.\nProduto: ${productTitle}\nSKU: ${sku}\nQuantidade: ${quantity} unidades\nIdioma: ${locale}`
      : locale === "es"
        ? `¡Hola! Quiero solicitar cotización mayorista B2B.\nProducto: ${productTitle}\nSKU: ${sku}\nCantidad: ${quantity} unidades\nIdioma: ${locale}`
        : `Hello! I would like a B2B bulk quote.\nProduct: ${productTitle}\nSKU: ${sku}\nQuantity: ${quantity} units\nLocale: ${locale}`;
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

type B2bQuoteButtonProps = {
  locale: AppLocale;
  href: string;
  className?: string;
};

/** Replaces Add to cart / Buy now once the quantity reaches the B2B tier. */
export function B2bQuoteButton({ locale, href, className }: B2bQuoteButtonProps) {
  return (
    <Button asChild variant="primary" className={cn("touch-target min-h-12 w-full", className)}>
      <a href={href} target="_blank" rel="noopener noreferrer">
        {B2B_CTA[locale]}
      </a>
    </Button>
  );
}

type Props = {
  locale: AppLocale;
  quantity: number;
  onQuantityChange: (next: number) => void;
  pricing: VolumePricingResult;
  currencyCode: string;
  /** WhatsApp B2B channel configured: adds the 15+ card and the quote CTA. */
  b2bEnabled: boolean;
  /** When true, retail "% OFF" badges and unit-price OFF copy are shown (Admin discounts live). */
  showDiscountBadges?: boolean;
  estimatedTotalLabel: string;
};

/**
 * Controlled volume ladder. The quantity lives in `ProductVariantPicker` so the cards, the
 * stepper, Add to cart, Buy now and the sticky bar always agree.
 */
export function PdpVolumeB2bSelector({
  locale,
  quantity,
  onQuantityChange,
  pricing,
  currencyCode,
  b2bEnabled,
  showDiscountBadges = false,
  estimatedTotalLabel,
}: Props) {
  const cards = buildVolumeCards(locale, quantity, b2bEnabled, showDiscountBadges);

  return (
    <section
      aria-label={SECTION_LABEL[locale]}
      className="space-y-3 rounded-2xl border border-border bg-background p-3 sm:p-4"
      data-ui-section="PdpVolumeB2bSelector"
    >
      <div
        className={cn(
          // 3 cards fit one row on mobile (no orphan); the 4-card B2B layout stays 2x2 until `sm`.
          "grid gap-1.5 sm:gap-2",
          cards.length >= 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3",
        )}
      >
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            aria-pressed={card.selected}
            onClick={() => onQuantityChange(card.qty)}
            className={cn(
              "cursor-pointer rounded-xl border p-2 text-left transition-colors sm:p-2.5",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              card.selected
                ? "border-ring bg-accent text-accent-foreground"
                : "border-border bg-background text-muted-foreground hover:border-foreground/40",
            )}
          >
            <span className="block text-xs font-semibold">{card.label}</span>
            {card.badge ? (
              <span
                className={cn(
                  "mt-0.5 inline-block text-[11px] font-bold",
                  card.selected ? "text-accent-foreground" : "text-foreground",
                )}
              >
                {card.badge}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {pricing.isB2bLocked ? (
        <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">{B2B_NOTE[locale]}</p>
      ) : (
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <span className="text-muted-foreground">
            {formatStorefrontMoney(locale, pricing.unitPriceFinal.toFixed(2), currencyCode)} /{" "}
            {UNIT_SHORT[locale]}
            {showDiscountBadges && pricing.tier.discountPercent > 0
              ? ` (${pricing.tier.discountPercent}% OFF)`
              : ""}
          </span>
          <span className="text-right">
            <span className="mr-1.5 text-xs text-muted-foreground">{estimatedTotalLabel}</span>
            <span className="text-base font-bold tabular-nums text-foreground">
              {formatStorefrontMoney(locale, pricing.totalPriceFinal.toFixed(2), currencyCode)}
            </span>
          </span>
        </div>
      )}
    </section>
  );
}
