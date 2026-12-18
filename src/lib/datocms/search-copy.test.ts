import { describe, expect, it } from "vitest";
import {
  isLegacyEditorialSearchCopy,
  PRODUCT_SEARCH_LEAD,
  resolveProductSearchCopy,
  resolveSearchIntroLead,
} from "./search-copy";

describe("isLegacyEditorialSearchCopy", () => {
  it("detects PT editorial framing", () => {
    expect(isLegacyEditorialSearchCopy("Pesquise páginas, artigos e autores.")).toBe(true);
  });

  it("keeps product-focused copy", () => {
    expect(isLegacyEditorialSearchCopy("Busque produtos, coleções ou artigos")).toBe(false);
  });
});

describe("resolveProductSearchCopy", () => {
  it("rewrites legacy editorial CMS strings", () => {
    expect(resolveProductSearchCopy("pt", "Pesquise páginas, artigos e autores.")).toBe(
      PRODUCT_SEARCH_LEAD.pt,
    );
  });

  it("falls back when empty", () => {
    expect(resolveProductSearchCopy("en", "  ")).toBe(PRODUCT_SEARCH_LEAD.en);
  });

  it("keeps non-legacy CMS text", () => {
    expect(resolveProductSearchCopy("pt", "Busca rápida na loja")).toBe("Busca rápida na loja");
  });
});

describe("resolveSearchIntroLead", () => {
  it("replaces legacy Structured Text intro with product lead", () => {
    const intro = {
      document: {
        type: "root",
        children: [
          {
            type: "paragraph",
            children: [{ type: "span", value: "Pesquise páginas, artigos e autores." }],
          },
        ],
      },
    };
    expect(resolveSearchIntroLead("pt", intro)).toBe(PRODUCT_SEARCH_LEAD.pt);
  });

  it("keeps non-legacy intro as Structured Text", () => {
    const intro = {
      document: {
        type: "root",
        children: [
          {
            type: "paragraph",
            children: [{ type: "span", value: "Encontre o snowboard ideal." }],
          },
        ],
      },
    };
    expect(resolveSearchIntroLead("pt", intro)).toBeNull();
  });
});
