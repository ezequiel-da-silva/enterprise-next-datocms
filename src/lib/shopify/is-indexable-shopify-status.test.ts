import { describe, expect, it } from "vitest";
import { isIndexableShopifyStatus } from "./is-indexable-shopify-status";

describe("isIndexableShopifyStatus", () => {
  it("treats ACTIVE and missing as indexable", () => {
    expect(isIndexableShopifyStatus("ACTIVE")).toBe(true);
    expect(isIndexableShopifyStatus("active")).toBe(true);
    expect(isIndexableShopifyStatus(null)).toBe(true);
    expect(isIndexableShopifyStatus(undefined)).toBe(true);
    expect(isIndexableShopifyStatus("")).toBe(true);
  });

  it("excludes ARCHIVED and DRAFT", () => {
    expect(isIndexableShopifyStatus("ARCHIVED")).toBe(false);
    expect(isIndexableShopifyStatus("DRAFT")).toBe(false);
    expect(isIndexableShopifyStatus("draft")).toBe(false);
  });
});
