import { createHash } from "node:crypto";
import { isAppLocale } from "@/constants/i18n";
import { GA_CSP_HOSTS, readGaMeasurementId } from "@/lib/analytics/ga-config";
import { SPEED_INSIGHTS_CSP_HOST, isSpeedInsightsEnabled } from "@/lib/analytics/speed-insights-config";
import { shopifyPrivacyCspHosts } from "@/lib/shopify/customer-privacy-config";
import { buildThemeBootScript } from "@/lib/theme-boot-script";

const DATO_ADMIN_FRAME =
  process.env.DATOCMS_ADMIN_FRAME_ANCESTOR ?? "https://boilerplate-dato.admin.datocms.com";

/** Next.js Draft Mode bypass cookie — presence forces nonce CSP + dynamic preview. */
export const DRAFT_BYPASS_COOKIE = "__prerender_bypass";

/**
 * Hosts only present when the matching env is set (consent-gated GA4, Shopify Customer Privacy,
 * Vercel Speed Insights). In prod `strict-dynamic` (nonce path) ignores script hosts; they are
 * listed for the static public CSP and for dev.
 */
function optionalCspHosts(): { script: string; connect: string; img: string } {
  const ga = readGaMeasurementId() ? GA_CSP_HOSTS.join(" ") : "";
  const shopify = shopifyPrivacyCspHosts();
  const speedInsights = isSpeedInsightsEnabled() ? SPEED_INSIGHTS_CSP_HOST : "";
  const join = (...parts: string[]) => parts.filter(Boolean).map((p) => ` ${p}`).join("");
  return {
    script: join(
      ga && "https://www.googletagmanager.com",
      shopify.length ? "https://cdn.shopify.com" : "",
      speedInsights,
    ),
    connect: join(ga, ...shopify, speedInsights),
    img: join(ga),
  };
}

/** SHA-256 (base64) of the theme boot IIFE — keep in sync via unit test. */
export function themeBootScriptSha256Base64(): string {
  return createHash("sha256").update(buildThemeBootScript(), "utf8").digest("base64");
}

function themeBootScriptCspHash(): string {
  return `'sha256-${themeBootScriptSha256Base64()}'`;
}

type StyleMode = { kind: "dev" } | { kind: "nonce"; nonce: string } | { kind: "static" };

function styleDirectives(mode: StyleMode): string[] {
  if (mode.kind === "dev") {
    return [
      "style-src 'self' 'unsafe-inline'",
      "style-src-elem 'self' 'unsafe-inline'",
      "style-src-attr 'unsafe-inline'",
    ];
  }
  if (mode.kind === "nonce") {
    return [
      `style-src 'self' 'nonce-${mode.nonce}'`,
      `style-src-elem 'self' 'nonce-${mode.nonce}'`,
      "style-src-attr 'unsafe-inline'",
    ];
  }
  return ["style-src 'self'", "style-src-elem 'self'", "style-src-attr 'unsafe-inline'"];
}

function assembleCsp(scriptSrc: string, styles: string[], optional: ReturnType<typeof optionalCspHosts>): string {
  return [
    "default-src 'self'",
    "object-src 'none'",
    scriptSrc,
    ...styles,
    /* Fontes via next/font: ficheiros em /_next/static — cobertos por font-src 'self'. */
    `img-src 'self' data: blob: https://www.datocms-assets.com https://image.mux.com https://cdn.shopify.com${optional.img}`,
    "font-src 'self' data:",
    `media-src 'self' https://www.datocms-assets.com https://*.mux.com https://cdn.shopify.com`,
    "manifest-src 'self'",
    `connect-src 'self' https://graphql.datocms.com ${DATO_ADMIN_FRAME}${optional.connect}`,
    `frame-ancestors 'self' https://plugins-cdn.datocms.com ${DATO_ADMIN_FRAME}`,
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
}

/**
 * CSP for cacheable public documents — no per-request nonce (enables Full Route Cache / ISR).
 * Theme boot allowed via sha256; theme vars CSS via `/theme-vars.css` (`style-src 'self'`).
 */
export function buildStaticPublicCsp(isDev: boolean): string {
  const optional = optionalCspHosts();
  const scriptExtra = isDev ? " 'unsafe-eval'" : "";
  return assembleCsp(
    `script-src 'self' ${themeBootScriptCspHash()}${scriptExtra}${optional.script}`,
    styleDirectives(isDev ? { kind: "dev" } : { kind: "static" }),
    optional,
  );
}

/** CSP for session / draft / API document responses — nonce + strict-dynamic in prod. */
export function buildNonceCsp(nonce: string, isDev: boolean): string {
  const optional = optionalCspHosts();
  const scriptExtra = isDev ? " 'unsafe-eval'" : " 'strict-dynamic'";
  return assembleCsp(
    `script-src 'self' 'nonce-${nonce}'${scriptExtra}${optional.script}`,
    styleDirectives(isDev ? { kind: "dev" } : { kind: "nonce", nonce }),
    optional,
  );
}

const SESSION_SEGMENTS = new Set(["cart", "account", "wishlist", "order"]);

/**
 * Paths that keep per-request nonce CSP (and stay dynamic). Public CMS/catalog routes use static CSP.
 */
export function needsNonceCsp(pathname: string, hasDraftBypass: boolean): boolean {
  if (hasDraftBypass) return true;
  const normalized = pathname.split("?")[0]?.split("#")[0] || "/";
  if (normalized === "/api" || normalized.startsWith("/api/")) return true;
  const parts = normalized.split("/").filter(Boolean);
  if (parts.length === 0) return false;
  const [first, second] = parts;
  if (first && isAppLocale(first) && second && SESSION_SEGMENTS.has(second)) return true;
  return false;
}
