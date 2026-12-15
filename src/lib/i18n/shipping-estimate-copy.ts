import type { AppLocale } from "@/constants/i18n";

export type ShippingEstimateCopy = {
  cepLabel: string;
  cepPlaceholder: string;
  submit: string;
  invalidCep: string;
  error: string;
  /** Prefix before `etaLabel` (e.g. “Prazo:”). */
  etaPrefix: string;
};

/** Form copy for the BR CEP buy-box simulator (UI language follows page locale). */
export const SHIPPING_ESTIMATE_COPY: Record<AppLocale, ShippingEstimateCopy> = {
  pt: {
    cepLabel: "Calcular frete",
    cepPlaceholder: "00000-000",
    submit: "Calcular",
    invalidCep: "Informe um CEP válido com 8 dígitos.",
    error: "Não foi possível estimar o frete. Tente de novo.",
    etaPrefix: "Prazo:",
  },
  en: {
    cepLabel: "Calculate shipping",
    cepPlaceholder: "00000-000",
    submit: "Calculate",
    invalidCep: "Enter a valid 8-digit Brazilian CEP.",
    error: "Could not estimate shipping. Please try again.",
    etaPrefix: "ETA:",
  },
  es: {
    cepLabel: "Calcular envío",
    cepPlaceholder: "00000-000",
    submit: "Calcular",
    invalidCep: "Introduce un CEP brasileño válido de 8 dígitos.",
    error: "No se pudo estimar el envío. Inténtalo de nuevo.",
    etaPrefix: "Plazo:",
  },
};

/** @deprecated Prefer `shippingEstimateCopyFor` / `SHIPPING_ESTIMATE_COPY`. */
export const SHIPPING_ESTIMATE_COPY_PT = SHIPPING_ESTIMATE_COPY.pt;

export function shippingEstimateCopyFor(locale: AppLocale): ShippingEstimateCopy {
  return SHIPPING_ESTIMATE_COPY[locale];
}
