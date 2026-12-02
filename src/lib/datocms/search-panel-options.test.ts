import { describe, expect, it } from "vitest";
import type { SearchHit } from "./search-hit";
import { buildSearchPanelOptions, moveActiveIndex } from "./search-panel-options";

const product = (id: string): SearchHit => ({
  id,
  title: id,
  href: `/en/products/${id}`,
  kind: "product",
  product: { handle: id, title: id } as SearchHit["product"],
});
const page = (id: string): SearchHit => ({ id, title: id, href: `/en/${id}`, kind: "page" });

describe("buildSearchPanelOptions", () => {
  it("orders products, content, then see-all", () => {
    const options = buildSearchPanelOptions({
      hits: [page("about"), product("a"), product("b")],
      seeAllHref: "/en/search?q=x",
    });
    expect(options.map((o) => o.kind)).toEqual(["product", "product", "content", "see-all"]);
    expect(options.at(-1)?.href).toBe("/en/search?q=x");
  });

  it("caps products at 4 and content at 4", () => {
    const options = buildSearchPanelOptions({
      hits: [
        ...["a", "b", "c", "d", "e"].map(product),
        ...["p1", "p2", "p3", "p4", "p5"].map(page),
      ],
      seeAllHref: "/s",
    });
    expect(options.filter((o) => o.kind === "product")).toHaveLength(4);
    expect(options.filter((o) => o.kind === "content")).toHaveLength(4);
  });

  it("uses recovery products then the catalog link when there are no hits", () => {
    const options = buildSearchPanelOptions({
      hits: [],
      recovery: { products: [product("top")], href: "/en/products" },
      seeAllHref: "/s",
    });
    expect(options.map((o) => o.kind)).toEqual(["recovery-product", "browse"]);
  });

  it("returns no options without hits or recovery", () => {
    expect(buildSearchPanelOptions({ hits: [], seeAllHref: "/s" })).toEqual([]);
  });
});

describe("moveActiveIndex", () => {
  it("starts at the first / last option", () => {
    expect(moveActiveIndex(-1, 1, 3)).toBe(0);
    expect(moveActiveIndex(-1, -1, 3)).toBe(2);
  });

  it("wraps around", () => {
    expect(moveActiveIndex(2, 1, 3)).toBe(0);
    expect(moveActiveIndex(0, -1, 3)).toBe(2);
  });

  it("returns -1 when empty", () => {
    expect(moveActiveIndex(0, 1, 0)).toBe(-1);
  });
});
