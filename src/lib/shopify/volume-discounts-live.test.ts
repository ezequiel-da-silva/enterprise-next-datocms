import { describe, expect, it } from "vitest";
import { areVolumeCheckoutDiscountsLive } from "@/lib/shopify/volume-discounts-live";

describe("areVolumeCheckoutDiscountsLive", () => {
  it("is false by default and for empty values", () => {
    expect(areVolumeCheckoutDiscountsLive({})).toBe(false);
    expect(areVolumeCheckoutDiscountsLive({ SHOPIFY_VOLUME_DISCOUNTS_LIVE: "" })).toBe(false);
    expect(areVolumeCheckoutDiscountsLive({ SHOPIFY_VOLUME_DISCOUNTS_LIVE: "0" })).toBe(false);
  });

  it("is true for 1 / true / yes (case-insensitive)", () => {
    expect(areVolumeCheckoutDiscountsLive({ SHOPIFY_VOLUME_DISCOUNTS_LIVE: "1" })).toBe(true);
    expect(areVolumeCheckoutDiscountsLive({ SHOPIFY_VOLUME_DISCOUNTS_LIVE: "true" })).toBe(true);
    expect(areVolumeCheckoutDiscountsLive({ SHOPIFY_VOLUME_DISCOUNTS_LIVE: "YES" })).toBe(true);
  });
});
