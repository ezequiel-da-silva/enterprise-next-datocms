import { afterEach, describe, expect, it, vi } from "vitest";
import { CONSENT_COOKIE, consentCookieValue } from "@/lib/consent/consent-cookie";
import { trackSearch } from "./ecommerce";
import { trackSearchPanelSelect } from "./search-events";
import type { SearchHit } from "@/lib/datocms/search-hit";

function grantConsent(): void {
  vi.stubGlobal("document", { cookie: `${CONSENT_COOKIE}=${consentCookieValue("granted")}` });
}

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(globalThis as object, "document");
});

const productHit = {
  id: "snow",
  title: "Snow",
  href: "/en/products/snow",
  kind: "product",
  product: { handle: "snow", title: "Snow", priceRange: { minVariantPrice: { amount: "10.5" } } },
} as unknown as SearchHit;

describe("trackSearch", () => {
  it("sends search_term and results_count (including zero)", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });
    grantConsent();
    trackSearch({ search_term: "  snow ", results_count: 0 });
    expect(gtag).toHaveBeenCalledWith("event", "search", { search_term: "snow", results_count: 0 });
  });

  it("ignores empty terms and no-ops without gtag", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });
    grantConsent();
    trackSearch({ search_term: "  ", results_count: 3 });
    expect(gtag).not.toHaveBeenCalled();
    vi.stubGlobal("window", {});
    expect(() => trackSearch({ search_term: "snow", results_count: 1 })).not.toThrow();
  });
});

describe("trackSearchPanelSelect", () => {
  it("sends select_item for product options", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });
    grantConsent();
    trackSearchPanelSelect({ kind: "product", href: "/en/products/snow", hit: productHit });
    expect(gtag).toHaveBeenCalledWith("event", "select_item", {
      item_list_id: "search_preview",
      item_list_name: "Search preview",
      items: [{ item_id: "snow", item_name: "Snow", price: 10.5, quantity: 1 }],
    });
  });

  it("uses the popular list for recovery products", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });
    grantConsent();
    trackSearchPanelSelect({ kind: "recovery-product", href: "/x", hit: productHit });
    expect(gtag.mock.calls[0]?.[2]).toMatchObject({ item_list_id: "search_popular" });
  });

  it("sends select_content for non-product options", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });
    grantConsent();
    trackSearchPanelSelect({ kind: "see-all", href: "/en/search?q=snow" });
    expect(gtag).toHaveBeenCalledWith("event", "select_content", {
      content_type: "search_see_all",
      content_id: "see-all",
      link_url: "/en/search?q=snow",
    });
  });
});