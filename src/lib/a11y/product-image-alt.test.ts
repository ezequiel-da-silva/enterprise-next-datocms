import { describe, expect, it } from "vitest";
import { resolveProductImageAlt } from "@/lib/a11y/product-image-alt";

describe("resolveProductImageAlt", () => {
  it("prefers non-empty altText", () => {
    expect(resolveProductImageAlt("  Red board  ", "Snowboard")).toBe("Red board");
  });

  it("falls back to the product title when altText is null or blank", () => {
    expect(resolveProductImageAlt(null, "Snowboard X")).toBe("Snowboard X");
    expect(resolveProductImageAlt("   ", "Snowboard X")).toBe("Snowboard X");
    expect(resolveProductImageAlt(undefined, "Snowboard X")).toBe("Snowboard X");
  });
});