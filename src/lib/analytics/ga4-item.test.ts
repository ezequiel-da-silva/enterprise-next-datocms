import { describe, expect, it } from "vitest";
import {
  formatGa4ItemVariant,
  resolveGa4ItemName,
  toGa4Item,
} from "@/lib/analytics/ga4-item";

describe("resolveGa4ItemName", () => {
  it("prefers Shopify Storefront title over CMS", () => {
    expect(resolveGa4ItemName("The Snowboard", "Prancha CMS")).toBe("The Snowboard");
    expect(resolveGa4ItemName("  Wax  ", "Cera")).toBe("Wax");
  });

  it("falls back to CMS title when Shopify is missing", () => {
    expect(resolveGa4ItemName(null, "Prancha CMS")).toBe("Prancha CMS");
    expect(resolveGa4ItemName("  ", "Prancha CMS")).toBe("Prancha CMS");
    expect(resolveGa4ItemName(undefined, undefined)).toBe("");
  });
});

describe("formatGa4ItemVariant", () => {
  it("joins option values with / (never Name: value)", () => {
    expect(
      formatGa4ItemVariant([
        { name: "Color", value: "Ice" },
        { name: "Size", value: "158" },
      ]),
    ).toBe("Ice / 158");
    expect(formatGa4ItemVariant([{ name: "Color", value: "Ice" }])).toBe("Ice");
  });

  it("omits Default Title and empty fallbacks", () => {
    expect(formatGa4ItemVariant([], "Default Title")).toBeUndefined();
    expect(formatGa4ItemVariant([], "  ")).toBeUndefined();
    expect(formatGa4ItemVariant([], null)).toBeUndefined();
  });

  it("uses fallback title when there are no options", () => {
    expect(formatGa4ItemVariant([], "158")).toBe("158");
    expect(formatGa4ItemVariant(null, "Powder")).toBe("Powder");
  });
});

describe("toGa4Item", () => {
  it("maps id/name/price/qty and variant consistently", () => {
    expect(
      toGa4Item({
        itemId: "board",
        itemName: "Board",
        price: 12.5,
        quantity: 1,
        selectedOptions: [{ name: "Color", value: "Ice" }],
      }),
    ).toEqual({
      item_id: "board",
      item_name: "Board",
      price: 12.5,
      quantity: 1,
      item_variant: "Ice",
    });
  });

  it("omits item_variant when Default Title", () => {
    expect(
      toGa4Item({
        itemId: "gift",
        itemName: "Gift Card",
        variantTitle: "Default Title",
      }),
    ).toEqual({ item_id: "gift", item_name: "Gift Card" });
  });
});