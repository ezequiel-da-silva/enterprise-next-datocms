import { describe, expect, it } from "vitest";
import { unavailableFallbackTitle } from "@/lib/i18n/unavailable-fallback-title";

describe("unavailableFallbackTitle", () => {
  it("localizes product and collection titles", () => {
    expect(unavailableFallbackTitle("product", "en")).toBe("Product");
    expect(unavailableFallbackTitle("product", "pt")).toBe("Produto");
    expect(unavailableFallbackTitle("collection", "es")).toBe("Colección");
  });
});