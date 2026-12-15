import { describe, expect, it } from "vitest";
import { categoriesWithoutDuplicateHrefs } from "./header-mega-menu";
import type { NavMegaMenuCategoryRecord, NavMegaMenuLinkRecord } from "@/infra/datocms/types-navigation";

function link(id: string, handle: string): NavMegaMenuLinkRecord {
  return {
    __typename: "LinkRecord",
    id,
    ctaLabel: handle,
    typeContent: "collection",
    externalLink: "",
    openInNewTab: false,
    ctaLinkAria: handle,
    internalLinkPage: null,
    internalLinkPost: null,
    internalLinkCategory: null,
    internalLinkAuthor: null,
    internalLinkProduct: null,
    internalLinkCollection: {
      __typename: "CollectionPageRecord",
      shopifyHandle: handle,
      title: handle,
    },
  } as NavMegaMenuLinkRecord;
}

function category(id: string, title: string, links: NavMegaMenuLinkRecord[]): NavMegaMenuCategoryRecord {
  return {
    __typename: "NavMegaMenuCategoryRecord",
    id,
    title,
    image: null,
    links,
  };
}

describe("categoriesWithoutDuplicateHrefs", () => {
  it("keeps the first column occurrence of a collection href", () => {
    const cats = [
      category("t", "Terreno", [link("1", "hydrogen"), link("2", "automated-collection")]),
      category("c", "Coleções", [
        link("3", "hydrogen"),
        link("4", "automated-collection"),
        link("5", "snowboards"),
      ]),
    ];
    const next = categoriesWithoutDuplicateHrefs(cats, "pt");
    expect(next[0]!.links.map((l) => l.ctaLabel)).toEqual(["hydrogen", "automated-collection"]);
    expect(next[1]!.links.map((l) => l.ctaLabel)).toEqual(["snowboards"]);
  });
});
