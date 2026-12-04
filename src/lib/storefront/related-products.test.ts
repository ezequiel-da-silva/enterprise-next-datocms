import { describe, expect, it } from "vitest";
import { fillShowcase, pickRelatedProducts } from "./related-products";

const p = (handle: string, availableForSale = true) => ({ handle, availableForSale });

describe("pickRelatedProducts", () => {
  it("excludes the current handle, dedupes and puts in-stock first", () => {
    const result = pickRelatedProducts([p("a", false), p("b"), p("current"), p("b"), p("c")], "current");
    expect(result.map((r) => r.handle)).toEqual(["b", "c", "a"]);
  });

  it("respects the limit", () => {
    expect(pickRelatedProducts([p("a"), p("b"), p("c")], null, 2)).toHaveLength(2);
  });
});

describe("fillShowcase", () => {
  it("shows only related products when nothing was viewed", () => {
    const { recent, fill } = fillShowcase([], [p("a"), p("b"), p("c"), p("d"), p("e")], "x");
    expect(recent).toEqual([]);
    expect(fill.map((f) => f.handle)).toEqual(["a", "b", "c", "d"]);
  });

  it("fills only the remaining slots and skips already viewed items", () => {
    const { recent, fill } = fillShowcase([p("a"), p("b")], [p("a"), p("c"), p("d"), p("e")], "x");
    expect(recent.map((r) => r.handle)).toEqual(["a", "b"]);
    expect(fill.map((f) => f.handle)).toEqual(["c", "d"]);
  });

  it("adds no fill when four items were viewed", () => {
    const viewed = ["a", "b", "c", "d", "e"].map((h) => p(h));
    const { recent, fill } = fillShowcase(viewed, [p("z")], null);
    expect(recent).toHaveLength(4);
    expect(fill).toEqual([]);
  });
});
