import { serializeJsonForScript } from "@/lib/security/serialize-json-for-script";
import { normalizeShopDomain } from "@/lib/shopify/parse-product-webhook";

type Env = Record<string, string | undefined>;

type Gtag = (...args: unknown[]) => void;

/** Always included so standard Shopify checkout hosts receive `_gl`. */
export const GA4_CHECKOUT_SHOPIFY_HOST = "checkout.shopify.com";

/**
 * Cross-domain linker hosts for GA4 → Shopify checkout.
 * Uses server env only (`SHOPIFY_CHECKOUT_DOMAIN` / `SHOPIFY_STORE_DOMAIN`); never invents hosts.
 */
export function buildGa4LinkerDomains(env: Env = process.env): string[] {
  const checkout =
    normalizeShopDomain(env.SHOPIFY_CHECKOUT_DOMAIN) || normalizeShopDomain(env.SHOPIFY_STORE_DOMAIN);
  const store = normalizeShopDomain(env.SHOPIFY_STORE_DOMAIN);
  const hosts = [checkout, store, GA4_CHECKOUT_SHOPIFY_HOST].filter(
    (host): host is string => Boolean(host),
  );
  return [...new Set(hosts)];
}

const DENIED = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
} as const;

const GRANTED = {
  ad_storage: "granted",
  ad_user_data: "granted",
  ad_personalization: "granted",
  analytics_storage: "granted",
} as const;

/**
 * Inline gtag bootstrap: Consent Mode grant (script only mounts after accept),
 * optional `linker` **before** `config`, then `config`.
 * Sets `window.__ndGaMeasurementId` so checkout `location.assign` can decorate `_gl`
 * without exposing `GA_MEASUREMENT_ID` as `NEXT_PUBLIC_*`.
 */
export function buildGa4BootstrapHtml(measurementId: string, domains: string[]): string {
  const lines = [
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}",
    `window.__ndGaMeasurementId=${serializeJsonForScript(measurementId)};`,
    `gtag('consent','default',${serializeJsonForScript(DENIED)});`,
    `gtag('consent','update',${serializeJsonForScript(GRANTED)});`,
    "gtag('js',new Date());",
  ];
  if (domains.length > 0) {
    lines.push(`gtag('set','linker',${serializeJsonForScript({ domains })});`);
  }
  lines.push(`gtag('config',${serializeJsonForScript(measurementId)});`);
  return lines.join("");
}

function readClientGaMeasurementId(preferred?: string | null): string | null {
  const fromArg = typeof preferred === "string" ? preferred.trim() : "";
  if (fromArg) return fromArg;
  if (typeof window === "undefined") return null;
  const fromWindow = (window as unknown as { __ndGaMeasurementId?: unknown }).__ndGaMeasurementId;
  return typeof fromWindow === "string" && fromWindow.trim() ? fromWindow.trim() : null;
}

/** Append GA4 `linker_param` (e.g. `_gl=…`) to a checkout URL for programmatic navigation. */
export function appendGaLinkerParam(url: string, linkerParam: string): string {
  const trimmed = linkerParam.trim().replace(/^\?/, "");
  if (!trimmed) return url;
  try {
    const parsed = new URL(url);
    /* Keep `~` unencoded — GA linker tokens rely on it; URLSearchParams would escape to %7E. */
    if (trimmed.startsWith("_gl=")) {
      parsed.searchParams.delete("_gl");
      const base = parsed.toString();
      const sep = base.includes("?") ? "&" : "?";
      return `${base}${sep}${trimmed}`;
    }
    if (trimmed.includes("=")) {
      const params = new URLSearchParams(trimmed);
      params.forEach((value, key) => {
        parsed.searchParams.set(key, value);
      });
      return parsed.toString();
    }
    parsed.searchParams.delete("_gl");
    const base = parsed.toString();
    const sep = base.includes("?") ? "&" : "?";
    return `${base}${sep}_gl=${trimmed}`;
  } catch {
    return url;
  }
}

/**
 * Navigate to Shopify checkout preserving cross-domain `_gl` when gtag is available.
 * Falls back to a plain assign when consent/gtag/measurement id is missing.
 */
export function assignCheckoutWithGaLinker(url: string, measurementId?: string | null): void {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  const id = readClientGaMeasurementId(measurementId);
  if (typeof gtag !== "function" || !id) {
    window.location.assign(url);
    return;
  }
  let settled = false;
  const go = (target: string) => {
    if (settled) return;
    settled = true;
    window.location.assign(target);
  };
  try {
    gtag("get", id, "linker_param", (linkerParam: string) => {
      const param = typeof linkerParam === "string" ? linkerParam : "";
      go(appendGaLinkerParam(url, param));
    });
  } catch {
    go(url);
    return;
  }
  /* gtag get may never call back if the field API is unavailable */
  window.setTimeout(() => go(url), 500);
}
