import { describe, expect, it } from "vitest";
import { matchesAll, optionGroups, selectionOf } from "./product-variant-selection";

const variants = [
  {
    options: [
      { name: "Size", value: "156" },
      { name: "Color", value: "Black" },
    ],
  },
  {
    options: [
      { name: "Size", value: "158" },
      { name: "Color", value: "Black" },
    ],
  },
  {
    options: [
      { name: "Size", value: "156" },
      { name: "Color", value: "White" },
    ],
  },
];

describe("optionGroups", () => {
  it("collects unique values per option name in encounter order", () => {
    expect(optionGroups(variants)).toEqual([
      { name: "Size", values: ["156", "158"] },
      { name: "Color", values: ["Black", "White"] },
    ]);
  });
});

describe("matchesAll / selectionOf", () => {
  it("builds selection from a variant and matches the right row", () => {
    const selection = selectionOf(variants[2]);
    expect(selection).toEqual({ Size: "156", Color: "White" });
    expect(matchesAll(variants[2]!, selection)).toBe(true);
    expect(matchesAll(variants[0]!, selection)).toBe(false);
  });

  it("returns empty selection for undefined", () => {
    expect(selectionOf(undefined)).toEqual({});
  });
});
