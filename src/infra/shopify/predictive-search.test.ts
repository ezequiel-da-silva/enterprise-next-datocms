import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const datoMocks = vi.hoisted(() => ({
  getProductPageCards: vi.fn(),
}));

vi.mock("@/infra/datocms/get-product-pages", () => ({
  getProductPageCards: datoMocks.getProductPageCards,
}));

import {
  mapPredictiveProduct,
  predictiveProductsToHits,
  predictiveSearchProducts,
} from "@/infra/shopify/predictive-search";

describe("mapPredictiveProduct", () => {
  it("maps a valid predictive product node", () => {
    expect(
      mapPredictiveProduct({
        id: "gid://shopify/Product/1",
        handle: "board",
        title: "Board",
        availableForSale: true,
        featuredImage: { url: "https://cdn.shopify.com/a.jpg", altText: "Board", width: 100, height: 100 },
        priceRange: { minVariantPrice: { amount: "199.00", currencyCode: "BRL" } },
        compareAtPriceRange: { minVariantPrice: { amount: "249.00", currencyCode: "BRL" } },
      }),
    ).toEqual({
      handle: "board",
      title: "Board",
      availableForSale: true,
      featuredImage: {
        url: "https://cdn.shopify.com/a.jpg",
        altText: "Board",
        width: 100,
        height: 100,
      },
      hoverImage: null,
      badge: null,
      priceRange: { minVariantPrice: { amount: "199.00", currencyCode: "BRL" } },
      compareAtPrice: { amount: "249.00", currencyCode: "BRL" },
      sizes: [],
    });
  });

  it("marks unavailable products and rejects invalid nodes", () => {
    expect(
      mapPredictiveProduct({
        handle: "wax",
        title: "Wax",
        availableForSale: false,
        priceRange: { minVariantPrice: { amount: "10.00", currencyCode: "USD" } },
      })?.availableForSale,
    ).toBe(false);
    expect(mapPredictiveProduct(null)).toBeNull();
    expect(mapPredictiveProduct({ handle: "x", title: "Y" })).toBeNull();
    expect(mapPredictiveProduct({ handle: "", title: "Y", priceRange: { minVariantPrice: { amount: "1", currencyCode: "USD" } } })).toBeNull();
  });

  it("filters hidden demo handles, seo.hidden metafield, and test tags", () => {
    const base = {
      title: "Hidden",
      availableForSale: true,
      priceRange: { minVariantPrice: { amount: "100.00", currencyCode: "BRL" } },
    };
    expect(mapPredictiveProduct({ ...base, handle: "the-hidden-snowboard" })).toBeNull();
    expect(
      mapPredictiveProduct({ ...base, handle: "board", seoHidden: { value: "1" } }),
    ).toBeNull();
    expect(
      mapPredictiveProduct({ ...base, handle: "board", tags: ["snow", "test"] }),
    ).toBeNull();
  });
});

describe("predictiveProductsToHits", () => {
  it("builds product SearchHits with locale hrefs", () => {
    const product = mapPredictiveProduct({
      handle: "board",
      title: "Board",
      availableForSale: true,
      priceRange: { minVariantPrice: { amount: "1", currencyCode: "USD" } },
    });
    expect(product).not.toBeNull();
    expect(predictiveProductsToHits([product!], "pt")).toEqual([
      {
        id: "board",
        title: "Board",
        href: "/pt/products/board",
        kind: "product",
        product,
      },
    ]);
  });
});

describe("predictiveSearchProducts", () => {
  beforeEach(() => {
    datoMocks.getProductPageCards.mockResolvedValue([]);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    datoMocks.getProductPageCards.mockReset();
    delete process.env.SHOPIFY_STORE_DOMAIN;
    delete process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  });

  it("returns [] when Storefront env is missing", async () => {
    await expect(predictiveSearchProducts("board", "en")).resolves.toEqual([]);
  });

  it("returns [] when the Storefront request fails", async () => {
    process.env.SHOPIFY_STORE_DOMAIN = "example.myshopify.com";
    process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN = "token";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 500 })),
    );
    await expect(predictiveSearchProducts("board", "en")).resolves.toEqual([]);
  });

  it.each([
    ["en", "US", "EN"],
    ["pt", "BR", "PT_BR"],
    ["es", "ES", "ES"],
  ] as const)("sends the %s market (%s / %s) in @inContext variables", async (locale, country, language) => {
    process.env.SHOPIFY_STORE_DOMAIN = "example.myshopify.com";
    process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN = "token";
    const bodies: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (...args: unknown[]) => {
        bodies.push(String((args[1] as RequestInit | undefined)?.body));
        return Response.json({ data: { predictiveSearch: { products: [] } } });
      }),
    );

    await predictiveSearchProducts("board", locale);

    const body = JSON.parse(bodies[0] ?? "{}") as {
      query: string;
      variables: Record<string, string>;
    };
    expect(body.query).toContain("@inContext(country: $country, language: $language)");
    expect(body.variables).toMatchObject({ query: "board", country, language });
  });

  it("parses products from a successful predictiveSearch payload", async () => {
    process.env.SHOPIFY_STORE_DOMAIN = "example.myshopify.com";
    process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN = "token";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          data: {
            predictiveSearch: {
              products: [
                {
                  id: "gid://shopify/Product/1",
                  handle: "board",
                  title: "Board",
                  availableForSale: true,
                  featuredImage: null,
                  priceRange: { minVariantPrice: { amount: "10.00", currencyCode: "USD" } },
                  compareAtPriceRange: { minVariantPrice: null },
                },
              ],
            },
          },
        }),
      ),
    );

    await expect(predictiveSearchProducts("bo", "en")).resolves.toEqual([
      {
        handle: "board",
        title: "Board",
        availableForSale: true,
        featuredImage: null,
        hoverImage: null,
        badge: null,
        profile: null,
        terrain: null,
        riderLevel: null,
        flex: null,
        ratingSummary: null,
        priceRange: { minVariantPrice: { amount: "10.00", currencyCode: "USD" } },
        compareAtPrice: null,
        sizes: [],
      },
    ]);
  });

  it("overlays localized DatoCMS title and badge from product_page cards", async () => {
    process.env.SHOPIFY_STORE_DOMAIN = "example.myshopify.com";
    process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN = "token";
    datoMocks.getProductPageCards.mockResolvedValueOnce([
      {
        handle: "the-complete-snowboard",
        title: "Prancha de Snowboard: Complete",
        badge: "new",
        profile: "camber",
        terrain: "all_mountain",
        riderLevel: "intermediate",
        flex: 6,
        baseImage: null,
        ratingSummary: null,
      },
    ]);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          data: {
            predictiveSearch: {
              products: [
                {
                  id: "gid://shopify/Product/2",
                  handle: "the-complete-snowboard",
                  title: "The Complete Snowboard",
                  availableForSale: true,
                  featuredImage: null,
                  priceRange: { minVariantPrice: { amount: "4431.00", currencyCode: "BRL" } },
                  compareAtPriceRange: { minVariantPrice: null },
                },
              ],
            },
          },
        }),
      ),
    );

    const results = await predictiveSearchProducts("neve", "pt");
    expect(results[0]).toMatchObject({
      handle: "the-complete-snowboard",
      title: "Prancha de Snowboard: Complete",
      badge: "new",
      terrain: "all_mountain",
      riderLevel: "intermediate",
    });
  });
});
