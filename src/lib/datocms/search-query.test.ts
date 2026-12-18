import { describe, expect, it } from "vitest";
import {
  SEARCH_MAX_LEN,
  isSearchResultsPath,
  normalizeSearchQuery,
  normalizeSearchQueryForMatch,
  readSearchQuery,
  searchResultsPath,
  stripSearchDiacritics,
} from "./search-query";

describe("normalizeSearchQuery", () => {
  it("applies NFKC", () => {
    expect(normalizeSearchQuery("ＳＮＯＷ")).toBe("SNOW");
    expect(normalizeSearchQuery("ﬁsh")).toBe("fish");
  });

  it("removes control characters", () => {
    expect(normalizeSearchQuery("sn\u0000o\u0007w\u007F")).toBe("snow");
  });

  it("treats tabs and newlines as whitespace and collapses runs", () => {
    expect(normalizeSearchQuery("  snow \t\n  board  ")).toBe("snow board");
  });

  it("caps length at SEARCH_MAX_LEN", () => {
    expect(SEARCH_MAX_LEN).toBe(120);
    expect(normalizeSearchQuery("a".repeat(500))).toHaveLength(SEARCH_MAX_LEN);
  });

  it("preserves SKU and spec symbols", () => {
    const sku = "SKU-12/34 + 5% (A&B)";
    expect(normalizeSearchQuery(sku)).toBe(sku);
  });

  it("returns empty for empty or nullish input", () => {
    expect(normalizeSearchQuery("")).toBe("");
    expect(normalizeSearchQuery("   ")).toBe("");
    expect(normalizeSearchQuery(null)).toBe("");
    expect(normalizeSearchQuery(undefined)).toBe("");
  });

  it("preserves diacritics for display and URLs", () => {
    expect(normalizeSearchQuery("  coleção  de  neve ")).toBe("coleção de neve");
  });
});

describe("stripSearchDiacritics & normalizeSearchQueryForMatch", () => {
  it("strips diacritics only for comparison", () => {
    expect(stripSearchDiacritics("Coleção Ação Épica")).toBe("Colecao Acao Epica");
    expect(normalizeSearchQueryForMatch("  Coleção   de  Pranchas  ")).toBe("Colecao de Pranchas");
    expect(normalizeSearchQueryForMatch(null)).toBe("");
  });
});

describe("readSearchQuery", () => {
  it("trims and accepts a short term", () => {
    expect(readSearchQuery("  snow  ")).toBe("snow");
  });

  it("uses the first array value", () => {
    expect(readSearchQuery(["snow", "board"])).toBe("snow");
  });

  it("returns empty for empty input and truncates oversized or multiline input", () => {
    expect(readSearchQuery("")).toBe("");
    expect(readSearchQuery("a".repeat(201))).toHaveLength(SEARCH_MAX_LEN);
    expect(readSearchQuery("a\nb")).toBe("a b");
  });
});

describe("searchResultsPath", () => {
  it("appends encoded q when present", () => {
    expect(searchResultsPath("/en/search", "snow board")).toBe(
      "/en/search?q=snow%20board",
    );
  });

  it("collapses whitespace before encoding q", () => {
    expect(searchResultsPath("/pt/pesquisar", "  snow   board  ")).toBe(
      "/pt/pesquisar?q=snow%20board",
    );
  });

  it("returns the path alone when q is empty", () => {
    expect(searchResultsPath("/pt/busca", "  ")).toBe("/pt/busca");
  });
});

describe("isSearchResultsPath", () => {
  it("matches equal paths ignoring trailing slash and query", () => {
    expect(isSearchResultsPath("/en/search", "/en/search")).toBe(true);
    expect(isSearchResultsPath("/en/search/", "/en/search")).toBe(true);
    expect(isSearchResultsPath("/en/search?q=snow", "/en/search")).toBe(true);
  });

  it("rejects different locale or slug", () => {
    expect(isSearchResultsPath("/pt/busca", "/en/search")).toBe(false);
    expect(isSearchResultsPath("/en/shop", "/en/search")).toBe(false);
  });
});
