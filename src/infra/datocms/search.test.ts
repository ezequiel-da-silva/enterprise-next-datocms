import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  datocmsFetch: vi.fn(),
  getProductPageCards: vi.fn(),
  searchStorefrontProducts: vi.fn(),
  buildSearchRecovery: vi.fn(),
}));

vi.mock("@/infra/datocms/client", () => ({ datocmsFetch: mocks.datocmsFetch }));
vi.mock("@/infra/datocms/get-product-pages", () => ({
  getProductPageCards: mocks.getProductPageCards,
}));
vi.mock("@/infra/shopify/catalog-search", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/infra/shopify/catalog-search")>();
  return { ...actual, searchStorefrontProducts: mocks.searchStorefrontProducts };
});
vi.mock("@/infra/datocms/search-recovery", () => ({
  buildSearchRecovery: mocks.buildSearchRecovery,
}));

import { mergeHits, searchSite, type SearchSiteData } from "./search";

const empty: SearchSiteData = { pages: [], posts: [], authors: [] };

describe("mergeHits — catálogo Shopify", () => {
  it("links products and collections to PDP / PLP paths", () => {
    const hits = mergeHits(
      {
        ...empty,
        products: [{ id: "p1", title: "Snowboard", shopifyHandle: "the-complete-snowboard" }],
        collections: [{ id: "c1", title: "Hydrogen", shopifyHandle: "hydrogen" }],
      },
      "pt",
    );
    expect(hits).toEqual([
      { id: "p1", title: "Snowboard", href: "/pt/products/the-complete-snowboard", kind: "product" },
      { id: "c1", title: "Hydrogen", href: "/pt/collections/hydrogen", kind: "collection" },
    ]);
  });

  it("skips products without a handle", () => {
    const hits = mergeHits(
      {
        ...empty,
        products: [
          { id: "p1", title: "Sem handle", shopifyHandle: null },
          { id: "p2", title: "Vazio", shopifyHandle: "   " },
        ],
      },
      "en",
    );
    expect(hits).toEqual([]);
  });

  it("skips storefront-only collections (frontpage, home-page)", () => {
    const hits = mergeHits(
      {
        ...empty,
        collections: [
          { id: "c1", title: "Home page", shopifyHandle: "frontpage" },
          { id: "c2", title: "Home", shopifyHandle: "Home-Page" },
          { id: "c3", title: "Sale", shopifyHandle: "sale" },
        ],
      },
      "es",
    );
    expect(hits.map((hit) => hit.href)).toEqual(["/es/collections/sale"]);
  });

  it("falls back to the handle when the title is empty and dedupes by href", () => {
    const hits = mergeHits(
      {
        ...empty,
        products: [
          { id: "p1", title: "", shopifyHandle: "board" },
          { id: "p2", title: "Board again", shopifyHandle: "board" },
        ],
      },
      "en",
    );
    expect(hits).toEqual([{ id: "p1", title: "board", href: "/en/products/board", kind: "product" }]);
  });
});

describe("searchSite — enriquecimento DatoCMS", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.datocmsFetch.mockResolvedValue({
      data: { pages: [], posts: [], authors: [], allLegalPages: [], products: [], collections: [] },
    });
    mocks.buildSearchRecovery.mockResolvedValue({ products: [], href: "/pt/loja" });
  });

  it("applies localized DatoCMS titles and badges to Storefront product hits", async () => {
    mocks.searchStorefrontProducts.mockResolvedValueOnce([
      {
        handle: "the-collection-snowboard-liquid",
        title: "The Collection Snowboard: Liquid",
        availableForSale: true,
        featuredImage: null,
        hoverImage: null,
        badge: null,
        priceRange: { minVariantPrice: { amount: "4747.00", currencyCode: "BRL" } },
        compareAtPrice: null,
        sizes: [],
      },
    ]);
    mocks.getProductPageCards.mockResolvedValueOnce([
      {
        handle: "the-collection-snowboard-liquid",
        title: "Coleção Snowboard: Liquid",
        badge: "limited",
        profile: "rocker",
        terrain: "powder",
        riderLevel: "advanced",
        flex: 7,
        baseImage: null,
        ratingSummary: null,
      },
    ]);

    const res = await searchSite("neve", "pt");
    expect(res.hits).toHaveLength(1);
    expect(res.hits[0]).toMatchObject({
      id: "the-collection-snowboard-liquid",
      title: "Coleção Snowboard: Liquid",
      kind: "product",
      product: {
        title: "Coleção Snowboard: Liquid",
        badge: "limited",
        terrain: "powder",
      },
    });
  });
});
