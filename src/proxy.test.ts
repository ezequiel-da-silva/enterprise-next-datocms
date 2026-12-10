import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { DEFAULT_APP_LOCALE } from "@/constants/i18n";
import { DRAFT_BYPASS_COOKIE } from "@/lib/security/csp";

const getRedirects = vi.fn();

vi.mock("@/infra/datocms/get-redirects", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/infra/datocms/get-redirects")>();
  return {
    ...actual,
    getRedirects: () => getRedirects(),
  };
});

import { proxy } from "./proxy";

const SECURITY_HEADERS = [
  "content-security-policy",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
  "cross-origin-opener-policy",
];

function makeRequest(path: string, init?: { acceptLanguage?: string; cookies?: Record<string, string> }): NextRequest {
  const headers = new Headers();
  if (init?.acceptLanguage) headers.set("accept-language", init.acceptLanguage);
  if (init?.cookies) {
    headers.set(
      "cookie",
      Object.entries(init.cookies)
        .map(([name, value]) => `${name}=${value}`)
        .join("; "),
    );
  }
  return new NextRequest(new URL(path, "https://example.com"), { headers });
}

describe("proxy", () => {
  beforeEach(() => {
    getRedirects.mockReset();
    getRedirects.mockResolvedValue({ data: { allRedirects: [] } });
  });

  it("redirects / to the default locale with a 308", async () => {
    const res = await proxy(makeRequest("/"));
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toContain(`/${DEFAULT_APP_LOCALE}`);
    expect(getRedirects).not.toHaveBeenCalled();
  });

  it("redirects / using Accept-Language when present", async () => {
    const res = await proxy(makeRequest("/", { acceptLanguage: "pt-BR,pt;q=0.9" }));
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toContain("/pt");
  });

  it("carries security headers on the root redirect", async () => {
    const res = await proxy(makeRequest("/"));
    for (const header of SECURITY_HEADERS) {
      expect(res.headers.get(header), `missing ${header}`).toBeTruthy();
    }
    expect(res.headers.get("x-frame-options")).toBeNull();
    expect(res.headers.get("content-security-policy")).toContain("frame-ancestors");
    expect(res.headers.get("strict-transport-security")).toBeTruthy();
  });

  it("applies security headers on a normal locale request without X-Frame-Options", async () => {
    const res = await proxy(makeRequest(`/${DEFAULT_APP_LOCALE}/page-two`));
    for (const header of SECURITY_HEADERS) {
      expect(res.headers.get(header), `missing ${header}`).toBeTruthy();
    }
    expect(res.headers.get("x-frame-options")).toBeNull();
    expect(res.headers.get("content-security-policy")).toContain("frame-ancestors");
  });

  it("blocks legacy object plugins and does not require cross-origin isolation", async () => {
    const res = await proxy(makeRequest(`/${DEFAULT_APP_LOCALE}`));
    expect(res.headers.get("content-security-policy")).toContain("object-src 'none'");
    expect(res.headers.get("cross-origin-embedder-policy")).toBeNull();
  });

  it("uses a static CSP (unsafe-inline Flight, no nonce/hash) on public routes", async () => {
    const a = (await proxy(makeRequest(`/${DEFAULT_APP_LOCALE}`))).headers.get("content-security-policy") ?? "";
    const b = (await proxy(makeRequest(`/${DEFAULT_APP_LOCALE}`))).headers.get("content-security-policy") ?? "";
    expect(a).toContain("script-src 'self' 'unsafe-inline'");
    expect(a).not.toMatch(/'sha256-[^']+'/);
    expect(a).not.toMatch(/'nonce-[^']+'/);
    expect(a).toBe(b);
    expect(
      (await proxy(makeRequest(`/${DEFAULT_APP_LOCALE}`))).headers.get(
        "x-middleware-request-content-security-policy",
      ),
    ).toBeNull();
  });

  it("emits a per-request nonce CSP on session routes and forwards it on the request", async () => {
    const res = await proxy(makeRequest(`/${DEFAULT_APP_LOCALE}/cart`));
    const responseCsp = res.headers.get("content-security-policy") ?? "";
    const requestCsp = res.headers.get("x-middleware-request-content-security-policy") ?? "";
    expect(responseCsp).toMatch(/'nonce-[^']+'/);
    expect(requestCsp).toBe(responseCsp);
    const nonce = requestCsp.match(/'nonce-([^']+)'/)?.[1] ?? "";
    expect(nonce).toMatch(/^[A-Za-z0-9+/_-]+={0,2}$/);

    const other = (await proxy(makeRequest(`/${DEFAULT_APP_LOCALE}/cart`))).headers.get("content-security-policy") ?? "";
    expect(other).not.toBe(responseCsp);
  });

  it("uses nonce CSP when the draft bypass cookie is present", async () => {
    const res = await proxy(
      makeRequest(`/${DEFAULT_APP_LOCALE}`, { cookies: { [DRAFT_BYPASS_COOKIE]: "1" } }),
    );
    const csp = res.headers.get("content-security-policy") ?? "";
    expect(csp).toMatch(/'nonce-[^']+'/);
    expect(res.headers.get("x-middleware-request-content-security-policy")).toBe(csp);
  });

  it("applies a published CMS redirect with security headers", async () => {
    getRedirects.mockResolvedValue({
      data: {
        allRedirects: [
          { id: "1", fromPathRedirect: "/en/old", toPathRedirect: "/en/new", statusRedirect: "301" },
        ],
      },
    });
    const res = await proxy(makeRequest("/en/old?x=1"));
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://example.com/en/new?x=1");
    expect(res.headers.get("content-security-policy")).toBeTruthy();
    expect(res.headers.get("x-frame-options")).toBeNull();
  });

  it("does not apply CMS redirects to /api", async () => {
    getRedirects.mockResolvedValue({
      data: {
        allRedirects: [
          { id: "1", fromPathRedirect: "/api/draft", toPathRedirect: "/en", statusRedirect: "301" },
        ],
      },
    });
    const res = await proxy(makeRequest("/api/draft"));
    expect(res.status).toBe(200);
    expect(getRedirects).not.toHaveBeenCalled();
  });

  describe("optional CSP hosts", () => {
    async function csp() {
      return (await proxy(makeRequest(`/${DEFAULT_APP_LOCALE}`))).headers.get("content-security-policy") ?? "";
    }

    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("leaves GA, Shopify consent and Speed Insights hosts out by default", async () => {
      vi.stubEnv("GA_MEASUREMENT_ID", "");
      vi.stubEnv("SHOPIFY_STOREFRONT_PUBLIC_TOKEN", "");
      vi.stubEnv("VERCEL", "");
      vi.stubEnv("SPEED_INSIGHTS_ENABLED", "");
      const header = await csp();
      expect(header).not.toContain("google");
      expect(header).not.toContain("vercel-scripts");
      expect(header).not.toMatch(/connect-src[^;]*myshopify/);
    });

    it("allows the Speed Insights host when it is enabled", async () => {
      vi.stubEnv("VERCEL", "1");
      const header = await csp();
      expect(header).toMatch(/script-src[^;]*https:\/\/va\.vercel-scripts\.com/);
      expect(header).toMatch(/connect-src[^;]*https:\/\/va\.vercel-scripts\.com/);
    });

    it("keeps Speed Insights out when forced off on Vercel", async () => {
      vi.stubEnv("VERCEL", "1");
      vi.stubEnv("SPEED_INSIGHTS_ENABLED", "0");
      expect(await csp()).not.toContain("vercel-scripts");
    });

    it("allows GA4 hosts when a measurement ID is set", async () => {
      vi.stubEnv("GA_MEASUREMENT_ID", "G-TEST123");
      const header = await csp();
      expect(header).toMatch(/connect-src[^;]*https:\/\/\*\.google-analytics\.com/);
      expect(header).toMatch(/img-src[^;]*https:\/\/www\.googletagmanager\.com/);
    });

    it("allows the shop domain for Customer Privacy when the public token is set", async () => {
      vi.stubEnv("SHOPIFY_STOREFRONT_PUBLIC_TOKEN", "pub");
      vi.stubEnv("SHOPIFY_STORE_DOMAIN", "shop.myshopify.com");
      vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.com");
      const header = await csp();
      expect(header).toMatch(/connect-src[^;]*https:\/\/shop\.myshopify\.com/);
      expect(header).toMatch(/connect-src[^;]*https:\/\/monorail-edge\.shopifysvc\.com/);
      expect(header).toMatch(/script-src[^;]*https:\/\/cdn\.shopify\.com/);
    });
  });

  it("does not spend CDA on metadata routes but still sets CSP", async () => {
    for (const path of ["/robots.txt", "/sitemap.xml", "/manifest.webmanifest", "/llms.txt"]) {
      getRedirects.mockClear();
      const res = await proxy(makeRequest(path));
      expect(getRedirects, path).not.toHaveBeenCalled();
      expect(res.headers.get("content-security-policy"), path).toBeTruthy();
    }
  });
});
