import { describe, expect, it } from "vitest";
import { shouldHideSearchProduct } from "./should-hide-search-product";

describe("shouldHideSearchProduct", () => {
  it("hides denylisted demo handles like the-hidden-snowboard", () => {
    expect(shouldHideSearchProduct({ handle: "the-hidden-snowboard" })).toBe(true);
    expect(shouldHideSearchProduct({ handle: " The-Hidden-Snowboard " })).toBe(true);
  });

  it("hides products with seo.hidden metafield set to 1 or true", () => {
    expect(shouldHideSearchProduct({ handle: "board", seoHidden: { value: "1" } })).toBe(true);
    expect(shouldHideSearchProduct({ handle: "board", seoHidden: { value: "true" } })).toBe(true);
    expect(shouldHideSearchProduct({ handle: "board", seoHidden: { value: "0" } })).toBe(false);
    expect(shouldHideSearchProduct({ handle: "board", seoHidden: null })).toBe(false);
  });

  it("hides products tagged as hidden, test, draft, or noindex (case-insensitive)", () => {
    expect(shouldHideSearchProduct({ handle: "board", tags: ["snow", "Test"] })).toBe(true);
    expect(shouldHideSearchProduct({ handle: "board", tags: ["oculto"] })).toBe(true);
    expect(shouldHideSearchProduct({ handle: "board", tags: ["hide-from-search"] })).toBe(true);
    expect(shouldHideSearchProduct({ handle: "board", tags: ["snow", "winter"] })).toBe(false);
  });

  it("allows normal active products through", () => {
    expect(
      shouldHideSearchProduct({
        handle: "the-complete-snowboard",
        tags: ["snowboard", "premium"],
        seoHidden: null,
      }),
    ).toBe(false);
  });
});
