import { afterEach, describe, expect, it, vi } from "vitest";
import {
  appendGaLinkerParam,
  assignCheckoutWithGaLinker,
  buildGa4BootstrapHtml,
  buildGa4LinkerDomains,
  GA4_CHECKOUT_SHOPIFY_HOST,
} from "@/lib/analytics/ga4-linker";

describe("buildGa4LinkerDomains", () => {
  it("dedupes checkout, store, and checkout.shopify.com", () => {
    expect(
      buildGa4LinkerDomains({
        SHOPIFY_STORE_DOMAIN: "https://Shop.myshopify.com/",
        SHOPIFY_CHECKOUT_DOMAIN: "checkout.brand.com",
      }),
    ).toEqual(["checkout.brand.com", "shop.myshopify.com", GA4_CHECKOUT_SHOPIFY_HOST]);
  });

  it("falls back to store domain when checkout domain is empty", () => {
    expect(buildGa4LinkerDomains({ SHOPIFY_STORE_DOMAIN: "loja.myshopify.com" })).toEqual([
      "loja.myshopify.com",
      GA4_CHECKOUT_SHOPIFY_HOST,
    ]);
  });

  it("still includes checkout.shopify.com when Shopify env is missing", () => {
    expect(buildGa4LinkerDomains({})).toEqual([GA4_CHECKOUT_SHOPIFY_HOST]);
  });
});

describe("buildGa4BootstrapHtml", () => {
  it("sets linker before config when domains are present", () => {
    const html = buildGa4BootstrapHtml("G-TEST123", ["shop.myshopify.com", GA4_CHECKOUT_SHOPIFY_HOST]);
    expect(html).toContain("window.__ndGaMeasurementId=\"G-TEST123\"");
    const linkerIdx = html.indexOf("gtag('set','linker'");
    const configIdx = html.indexOf("gtag('config',\"G-TEST123\")");
    expect(linkerIdx).toBeGreaterThan(-1);
    expect(configIdx).toBeGreaterThan(linkerIdx);
    expect(html).toContain("\"domains\":[\"shop.myshopify.com\",\"checkout.shopify.com\"]");
  });

  it("omits linker set when domains are empty", () => {
    const html = buildGa4BootstrapHtml("G-TEST123", []);
    expect(html).not.toContain("gtag('set','linker'");
    expect(html).toContain("gtag('config',\"G-TEST123\")");
  });
});

describe("appendGaLinkerParam", () => {
  it("merges _gl query from linker_param key=value form", () => {
    expect(appendGaLinkerParam("https://shop.myshopify.com/cart/c/abc", "_gl=1~xyz")).toBe(
      "https://shop.myshopify.com/cart/c/abc?_gl=1~xyz",
    );
  });

  it("returns the original URL when the param is empty", () => {
    expect(appendGaLinkerParam("https://shop.myshopify.com/cart", "  ")).toBe(
      "https://shop.myshopify.com/cart",
    );
  });
});

describe("assignCheckoutWithGaLinker", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("assigns immediately when gtag is missing", () => {
    const assign = vi.fn();
    vi.stubGlobal("window", { location: { assign }, gtag: undefined });
    assignCheckoutWithGaLinker("https://shop.myshopify.com/cart/c/1");
    expect(assign).toHaveBeenCalledWith("https://shop.myshopify.com/cart/c/1");
  });

  it("decorates with linker_param from gtag get", () => {
    const assign = vi.fn();
    const gtag = vi.fn((...args: unknown[]) => {
      if (args[0] === "get" && args[2] === "linker_param") {
        (args[3] as (v: string) => void)("_gl=1~abc");
      }
    });
    vi.stubGlobal("window", {
      location: { assign },
      gtag,
      __ndGaMeasurementId: "G-TEST",
      setTimeout: (_fn: () => void) => {
        /* do not fire fallback in this test */
        return 0 as unknown as ReturnType<typeof setTimeout>;
      },
    });
    assignCheckoutWithGaLinker("https://shop.myshopify.com/cart/c/1");
    expect(gtag).toHaveBeenCalledWith("get", "G-TEST", "linker_param", expect.any(Function));
    expect(assign).toHaveBeenCalledWith("https://shop.myshopify.com/cart/c/1?_gl=1~abc");
  });
});