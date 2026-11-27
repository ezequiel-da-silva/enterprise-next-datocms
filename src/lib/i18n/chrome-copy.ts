import type { AppLocale } from "@/constants/i18n";

export type ChromeCopy = {
  /** Template with `{amount}` for free-shipping threshold announcement. */
  announcementFreeShippingTemplate: string;
  /** Flat free shipping when `shippingRate === "0.00"` and no threshold. */
  announcementFreeShippingFlat: string;
  announcementReturns: string;
  /**
   * PT-only CDC cooling-off cue appended after free-shipping lines.
   * Empty in en/es — never invent Art. 49 outside Brazilian storefront.
   */
  announcementCdcCoolingOff: string;
  footerBrandTagline: string;
  footerSecureCheckout: string;
  footerPaymentsLabel: string;
  /** Mega-menu footer CTA → collections index. */
  megaMenuShopAll: string;
};

export const CHROME_COPY: Record<AppLocale, ChromeCopy> = {
  en: {
    announcementFreeShippingTemplate: "Free shipping from {amount}",
    announcementFreeShippingFlat: "Free shipping on all orders",
    announcementReturns: "Free returns within 30 days",
    announcementCdcCoolingOff: "",
    footerBrandTagline: "Premium boards and gear for every mountain.",
    footerSecureCheckout: "Secure checkout powered by Shopify",
    footerPaymentsLabel: "Accepted payment methods",
    megaMenuShopAll: "Shop all",
  },
  pt: {
    announcementFreeShippingTemplate: "Frete grátis a partir de {amount}",
    announcementFreeShippingFlat: "Frete grátis em todos os pedidos",
    announcementReturns: "Devolução grátis em até 30 dias",
    announcementCdcCoolingOff:
      "Arrependimento em 7 dias (Art. 49) — detalhes na Política de reembolso",
    footerBrandTagline: "Pranchas e equipamento premium para cada montanha.",
    footerSecureCheckout: "Checkout seguro com Shopify",
    footerPaymentsLabel: "Formas de pagamento aceitas",
    megaMenuShopAll: "Ver todas as pranchas",
  },
  es: {
    announcementFreeShippingTemplate: "Envío gratis desde {amount}",
    announcementFreeShippingFlat: "Envío gratis en todos los pedidos",
    announcementReturns: "Devoluciones gratis en 30 días",
    announcementCdcCoolingOff: "",
    footerBrandTagline: "Tablas y equipo premium para cada montaña.",
    footerSecureCheckout: "Pago seguro con Shopify",
    footerPaymentsLabel: "Métodos de pago aceptados",
    megaMenuShopAll: "Ver todas las tablas",
  },
};

export function chromeCopy(locale: AppLocale): ChromeCopy {
  return CHROME_COPY[locale];
}

export function resolveAnnouncementFreeShipping(template: string, amountLabel: string): string {
  return template.replaceAll("{amount}", amountLabel);
}
