import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONSENT_COOKIE, consentCookieValue } from "@/lib/consent/consent-cookie";
import {
  flushQueuedGaEvents,
  resetGaEventQueueForTests,
  sendPurchaseMeasurementProtocol,
  trackAddToCart,
  trackBeginCheckout,
  trackPurchase,
  trackRemoveFromCart,
  trackSelectContent,
  trackSelectItem,
  trackViewCart,
  trackViewItem,
  trackViewItemList,
} from "@/lib/analytics/ecommerce";

function setDocumentCookie(value: string): void {
  vi.stubGlobal("document", { cookie: value });
}

function grantConsentCookie(): void {
  setDocumentCookie(`${CONSENT_COOKIE}=${consentCookieValue("granted")}`);
}

function clearConsentCookie(): void {
  setDocumentCookie("");
}

describe("ecommerce tracking", () => {
  beforeEach(() => {
    resetGaEventQueueForTests();
    clearConsentCookie();
  });

  afterEach(() => {
    resetGaEventQueueForTests();
    clearConsentCookie();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(globalThis as object, "window");
    Reflect.deleteProperty(globalThis as object, "document");
  });

  it("no-ops without window / gtag", () => {
    expect(() =>
      trackViewItem({ currency: "USD", value: 10, items: [{ item_id: "a", item_name: "A" }] }),
    ).not.toThrow();
  });

  it("no-ops when consent is missing even if gtag exists", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });
    clearConsentCookie();
    trackViewItem({ currency: "USD", value: 10, items: [{ item_id: "a", item_name: "A" }] });
    expect(gtag).not.toHaveBeenCalled();
  });

  it("fires view_item, add_to_cart, and purchase through gtag with currency fallback", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });
    grantConsentCookie();

    trackViewItem({
      currency: "  ",
      value: 12.5,
      items: [{ item_id: "board", item_name: "Board", price: 12.5, quantity: 1, item_variant: "Ice" }],
    });
    trackAddToCart({
      currency: "brl",
      value: 25,
      items: [{ item_id: "board", item_name: "Board", price: 12.5, quantity: 2 }],
    });
    trackPurchase({
      transaction_id: " #1001 ",
      currency: "usd",
      value: 12.5,
      items: [{ item_id: "board", item_name: "Board", price: 12.5, quantity: 1 }],
    });

    expect(gtag).toHaveBeenCalledWith("event", "view_item", {
      currency: "USD",
      value: 12.5,
      items: [{ item_id: "board", item_name: "Board", price: 12.5, quantity: 1, item_variant: "Ice" }],
    });
    expect(gtag).toHaveBeenCalledWith("event", "add_to_cart", {
      currency: "BRL",
      value: 25,
      items: [{ item_id: "board", item_name: "Board", price: 12.5, quantity: 2 }],
    });
    expect(gtag).toHaveBeenCalledWith("event", "purchase", {
      currency: "USD",
      value: 12.5,
      items: [{ item_id: "board", item_name: "Board", price: 12.5, quantity: 1 }],
      transaction_id: "#1001",
    });
  });

  it("fires begin_checkout, view_cart, remove_from_cart, view_item_list, select_item, and select_content", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });
    grantConsentCookie();
    const item = { item_id: "board", item_name: "Board", price: 10, quantity: 1 };

    trackBeginCheckout({ currency: "usd", value: 10, items: [item] });
    trackViewCart({ currency: "brl", value: 99, items: [item] });
    trackRemoveFromCart({ currency: "eur", value: 20, items: [{ ...item, quantity: 2 }] });
    trackViewItemList({ item_list_id: "shop", item_list_name: "Shop", items: [item] });
    trackSelectItem({ item_list_id: "shop", item_list_name: "Shop", items: [item] });
    trackSelectContent({ content_type: "hero_cta", content_id: "image_side:/en/shop", link_url: "/en/shop" });

    expect(gtag).toHaveBeenCalledWith("event", "begin_checkout", {
      currency: "USD",
      value: 10,
      items: [item],
    });
    expect(gtag).toHaveBeenCalledWith("event", "view_cart", {
      currency: "BRL",
      value: 99,
      items: [item],
    });
    expect(gtag).toHaveBeenCalledWith("event", "remove_from_cart", {
      currency: "EUR",
      value: 20,
      items: [{ ...item, quantity: 2 }],
    });
    expect(gtag).toHaveBeenCalledWith("event", "view_item_list", {
      item_list_id: "shop",
      item_list_name: "Shop",
      items: [item],
    });
    expect(gtag).toHaveBeenCalledWith("event", "select_item", {
      item_list_id: "shop",
      item_list_name: "Shop",
      items: [item],
    });
    expect(gtag).toHaveBeenCalledWith("event", "select_content", {
      content_type: "hero_cta",
      content_id: "image_side:/en/shop",
      link_url: "/en/shop",
    });
  });

  it("no-ops the funnel events without consent (LGPD)", () => {
    expect(() => {
      trackBeginCheckout({ currency: "USD", value: 1, items: [] });
      trackViewCart({ currency: "BRL", value: 1, items: [] });
      trackRemoveFromCart({ currency: "USD", value: 1, items: [] });
      trackViewItemList({ items: [] });
    }).not.toThrow();

    const gtag = vi.fn();
    vi.stubGlobal("window", {});
    clearConsentCookie();
    trackViewCart({ currency: "BRL", value: 10, items: [{ item_id: "a", item_name: "A" }] });
    expect(gtag).not.toHaveBeenCalled();
  });

  it("queues view_item / view_cart after consent until gtag bootstraps, then flushes once", () => {
    vi.useFakeTimers();
    try {
      const win: { gtag?: ReturnType<typeof vi.fn> } = {};
      vi.stubGlobal("window", win);
      grantConsentCookie();

      trackViewItem({
        currency: "USD",
        value: 12,
        items: [{ item_id: "board", item_name: "Board", quantity: 1 }],
      });
      trackViewCart({
        currency: "BRL",
        value: 99,
        items: [{ item_id: "board", item_name: "Board", quantity: 1 }],
      });
      expect(win.gtag).toBeUndefined();

      const gtag = vi.fn();
      win.gtag = gtag;
      flushQueuedGaEvents();

      expect(gtag).toHaveBeenCalledTimes(2);
      expect(gtag).toHaveBeenNthCalledWith(1, "event", "view_item", {
        currency: "USD",
        value: 12,
        items: [{ item_id: "board", item_name: "Board", quantity: 1 }],
      });
      expect(gtag).toHaveBeenNthCalledWith(2, "event", "view_cart", {
        currency: "BRL",
        value: 99,
        items: [{ item_id: "board", item_name: "Board", quantity: 1 }],
      });

      flushQueuedGaEvents();
      expect(gtag).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not enqueue events when consent was never granted", () => {
    const win: { gtag?: ReturnType<typeof vi.fn> } = {};
    vi.stubGlobal("window", win);
    clearConsentCookie();
    trackViewItem({ currency: "USD", value: 1, items: [{ item_id: "a", item_name: "A" }] });
    const gtag = vi.fn();
    win.gtag = gtag;
    flushQueuedGaEvents();
    expect(gtag).not.toHaveBeenCalled();
  });
});

describe("sendPurchaseMeasurementProtocol", () => {
  it("skips when GA env is missing", async () => {
    const fetchImpl = vi.fn();
    await expect(
      sendPurchaseMeasurementProtocol(
        { transaction_id: "#1", currency: "USD", value: 1, items: [] },
        {},
        fetchImpl,
      ),
    ).resolves.toEqual({ ok: true, skipped: true, reason: "missing_config" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("posts purchase to the Measurement Protocol endpoint", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, text: async () => "" });
    const result = await sendPurchaseMeasurementProtocol(
      {
        transaction_id: "#1001",
        currency: "brl",
        value: 99,
        items: [{ item_id: "board", item_name: "Board", price: 99, quantity: 1 }],
        client_id: "123.456",
      },
      { GA_MEASUREMENT_ID: "G-TEST123", GA_API_SECRET: "secret" },
      fetchImpl,
    );
    expect(result).toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledOnce();
    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("measurement_id=G-TEST123");
    expect(url).toContain("api_secret=secret");
    const body = JSON.parse(String(init.body)) as {
      client_id: string;
      events: Array<{ name: string; params: { transaction_id: string; currency: string; value: number } }>;
    };
    expect(body.client_id).toBe("123.456");
    expect(body.events[0]?.name).toBe("purchase");
    expect(body.events[0]?.params).toMatchObject({
      transaction_id: "#1001",
      currency: "BRL",
      value: 99,
    });
  });

  it("uses a fallback client_id when the preferred value is invalid", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, text: async () => "" });
    await sendPurchaseMeasurementProtocol(
      {
        transaction_id: "#1",
        currency: "USD",
        value: 1,
        items: [],
        client_id: "bad",
      },
      { GA_MEASUREMENT_ID: "G-TEST", GA_API_SECRET: "secret" },
      fetchImpl,
    );
    const body = JSON.parse(String((fetchImpl.mock.calls[0] as [string, RequestInit])[1].body)) as {
      client_id: string;
    };
    expect(body.client_id).not.toBe("bad");
    expect(body.client_id.length).toBeGreaterThan(0);
  });
});