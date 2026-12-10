import { describe, expect, it } from "vitest";
import { contentNeedsCatalogFilters, contentNeedsProductsCatalog } from "./get-product-pages";

describe("contentNeedsCatalogFilters", () => {
  it("is false for featured Shopify listings with hasLimit", () => {
    const blocks = [
      {
        __typename: "ContentListingSectionRecord",
        content_source: "shopify",
        hasLimit: true,
      },
    ];
    expect(contentNeedsProductsCatalog(blocks)).toBe(true);
    expect(contentNeedsCatalogFilters(blocks)).toBe(false);
  });

  it("is true for filterable Shopify PLPs without hasLimit", () => {
    const blocks = [
      {
        __typename: "ContentListingSectionRecord",
        content_source: "shopify",
        hasLimit: false,
      },
    ];
    expect(contentNeedsCatalogFilters(blocks)).toBe(true);
  });

  it("ignores blog listings", () => {
    expect(
      contentNeedsCatalogFilters([
        {
          __typename: "ContentListingSectionRecord",
          content_source: "blog",
          hasLimit: false,
        },
      ]),
    ).toBe(false);
  });
});
