"use client";

import { Button } from "@/components/atoms/button";
import type { AddToCartAction } from "@/components/patterns/add-to-cart-button";
import { useOptionalCartDrawer } from "@/components/patterns/cart-drawer-context";
import type { AppLocale } from "@/constants/i18n";
import { B2B_MIN_QUANTITY, calculateVolumePricing } from "@/core/use-cases/volume-pricing";
import { formatStorefrontMoney } from "@/lib/shopify/format-money";
import { useActionState, useEffect, useState } from "react";

type Props = {
  locale: AppLocale;
  variantId: string;
  sku: string;
  productTitle: string;
  unitPrice: number;
  currencyCode: string;
  whatsappB2bPhone: string;
  addToCartAction: AddToCartAction;
};

const QUICK_PRESETS = [
  { labelPt: "1–2 un", labelEn: "1–2 units", labelEs: "1–2 uds", qty: 1, badge: "0% OFF" },
  { labelPt: "3–5 un", labelEn: "3–5 units", labelEs: "3–5 uds", qty: 3, badge: "10% OFF" },
  { labelPt: "6–14 un", labelEn: "6–14 units", labelEs: "6–14 uds", qty: 6, badge: "15% OFF" },
  {
    labelPt: "15+ (Lote B2B)",
    labelEn: "15+ (B2B Bulk)",
    labelEs: "15+ (Mayorista)",
    qty: 15,
    badge: "B2B",
  },
] as const;

export function PdpVolumeB2bSelector({
  locale,
  variantId,
  sku,
  productTitle,
  unitPrice,
  currencyCode,
  whatsappB2bPhone,
  addToCartAction,
}: Props) {
  const [quantity, setQuantity] = useState<number>(1);
  const [state, formAction, pending] = useActionState(addToCartAction, { status: "idle" });
  const drawer = useOptionalCartDrawer();

  useEffect(() => {
    if (state.status === "success" && state.cart) {
      drawer?.openWithCart(state.cart);
    }
  }, [state, drawer]);

  const pricing = calculateVolumePricing(unitPrice, quantity);

  const sanitizedPhone = whatsappB2bPhone.replace(/\D/g, "");
  const b2bMessage =
    locale === "pt"
      ? `Olá! Gostaria de solicitar cotação de lote B2B.\nProduto: ${productTitle}\nSKU: ${sku}\nQuantidade: ${quantity} unidades\nIdioma: ${locale}`
      : locale === "es"
        ? `¡Hola! Quiero solicitar cotización mayorista B2B.\nProducto: ${productTitle}\nSKU: ${sku}\nCantidad: ${quantity} unidades\nIdioma: ${locale}`
        : `Hello! I would like a B2B bulk quote.\nProduct: ${productTitle}\nSKU: ${sku}\nQuantity: ${quantity} units\nLocale: ${locale}`;

  const whatsappHref = `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(b2bMessage)}`;

  return (
    <section
      aria-label={
        locale === "pt"
          ? "Desconto progressivo por volume"
          : locale === "es"
            ? "Descuento progresivo por volumen"
            : "Volume discount selector"
      }
      className="mt-6 space-y-4 rounded-2xl border border-border bg-background p-4"
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {QUICK_PRESETS.map((preset) => {
          const isSelected =
            (preset.qty === 1 && quantity >= 1 && quantity <= 2) ||
            (preset.qty === 3 && quantity >= 3 && quantity <= 5) ||
            (preset.qty === 6 && quantity >= 6 && quantity <= 14) ||
            (preset.qty === 15 && quantity >= B2B_MIN_QUANTITY);

          const label =
            locale === "pt" ? preset.labelPt : locale === "es" ? preset.labelEs : preset.labelEn;

          return (
            <button
              key={preset.qty}
              type="button"
              onClick={() => setQuantity(preset.qty)}
              className={`cursor-pointer rounded-xl border p-2.5 text-left transition-colors ${
                isSelected
                  ? "border-ring bg-accent text-accent-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-foreground/40"
              }`}
            >
              <span className="block text-xs font-semibold">{label}</span>
              <span className="mt-0.5 inline-block text-[11px] font-bold text-accent-foreground">
                {preset.badge}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4">
        <label htmlFor="pdp-volume-qty-input" className="text-sm font-medium text-foreground">
          {locale === "pt" ? "Quantidade" : locale === "es" ? "Cantidad" : "Quantity"}
        </label>
        <div className="inline-flex items-center rounded-lg border border-border">
          <button
            type="button"
            className="touch-target cursor-pointer px-3 py-1.5 text-sm font-bold"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label={
              locale === "pt"
                ? "Diminuir quantidade"
                : locale === "es"
                  ? "Disminuir cantidad"
                  : "Decrease quantity"
            }
          >
            −
          </button>
          <input
            id="pdp-volume-qty-input"
            type="number"
            min={1}
            max={999}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
            className="w-16 border-x border-border bg-transparent py-1.5 text-center text-sm font-semibold tabular-nums"
          />
          <button
            type="button"
            className="touch-target cursor-pointer px-3 py-1.5 text-sm font-bold"
            onClick={() => setQuantity((q) => q + 1)}
            aria-label={
              locale === "pt"
                ? "Aumentar quantidade"
                : locale === "es"
                  ? "Aumentar cantidad"
                  : "Increase quantity"
            }
          >
            +
          </button>
        </div>
      </div>

      {!pricing.isB2bLocked ? (
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-muted-foreground">
            {formatStorefrontMoney(locale, pricing.unitPriceFinal.toFixed(2), currencyCode)} / un
            {pricing.tier.discountPercent > 0 ? ` (${pricing.tier.discountPercent}% OFF)` : ""}
          </span>
          <span className="text-base font-bold text-foreground">
            {formatStorefrontMoney(locale, pricing.totalPriceFinal.toFixed(2), currencyCode)}
          </span>
        </div>
      ) : (
        <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          {locale === "pt"
            ? "Pedidos a partir de 15 unidades seguem tabela atacado/B2B com condição personalizada."
            : locale === "es"
              ? "Pedidos desde 15 unidades aplican a tarifa mayorista B2B personalizada."
              : "Orders of 15+ units qualify for custom B2B wholesale pricing."}
        </p>
      )}

      {pricing.isB2bLocked ? (
        <Button asChild variant="primary" className="w-full">
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
            {locale === "pt"
              ? "Solicitar Cotação de Lote (WhatsApp)"
              : locale === "es"
                ? "Solicitar Cotización de Lote (WhatsApp)"
                : "Request Bulk Quote (WhatsApp)"}
          </a>
        </Button>
      ) : (
        <form action={formAction}>
          <input type="hidden" name="variantId" value={variantId} />
          <input type="hidden" name="quantity" value={quantity} />
          <input type="hidden" name="locale" value={locale} />
          <Button type="submit" variant="primary" className="w-full" disabled={pending}>
            {pending
              ? locale === "pt"
                ? "Adicionando..."
                : locale === "es"
                  ? "Añadiendo..."
                  : "Adding..."
              : locale === "pt"
                ? "Adicionar ao Carrinho"
                : locale === "es"
                  ? "Añadir al Carrito"
                  : "Add to Cart"}
          </Button>
          {state.status === "error" && state.message ? (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {state.message}
            </p>
          ) : null}
        </form>
      )}
    </section>
  );
}
