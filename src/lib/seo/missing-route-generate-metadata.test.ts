import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Metadata } from "next";

vi.mock("@/infra/datocms/get-product-page", () => ({
  getProductPageByHandle: vi.fn(async () => ({ data: { productPage: null, _site: { faviconMetaTags: null } } })),
}));
vi.mock("@/infra/datocms/get-product-commerce-meta", () => ({
  getProductCommerceMeta: vi.fn(async () => null),
}));
vi.mock("@/infra/datocms/get-site-seo", () => ({
  getSiteSeo: vi.fn(async () => ({ data: null })),
  pickSiteSeo: vi.fn(() => null),
}));
vi.mock("@/lib/seo/resolve-site-og-image", () => ({
  resolveSiteOgImage: vi.fn(async () => ""),
}));
vi.mock("@/infra/shopify/storefront", () => ({
  getStorefrontProductByHandle: vi.fn(async () => null),
  getStorefrontCollectionByHandle: vi.fn(async () => null),
}));
vi.mock("@/infra/datocms/get-collection-page", () => ({
  getCollectionPageByHandle: vi.fn(async () => ({
    data: { collectionPage: null, _site: { faviconMetaTags: null } },
  })),
}));
vi.mock("@/infra/datocms/get-page", () => ({
  getPageBySlug: vi.fn(async () => ({ data: { page: null, _site: { faviconMetaTags: null } } })),
}));
vi.mock("@/infra/datocms/get-legal-page", () => ({
  getLegalPageBySlugResult: vi.fn(async () => null),
  getLegalPageBySlug: vi.fn(async () => null),
  legalPagePath: vi.fn(() => "/pt/legal"),
}));
vi.mock("@/infra/datocms/get-search-page", () => ({
  getSearchPage: vi.fn(async () => null),
  contentNeedsSearchResults: vi.fn(() => false),
  isSearchPageAliasSlug: vi.fn(() => false),
  searchPagePath: vi.fn(() => "/pt/search"),
}));
vi.mock("@/infra/datocms/get-blog", () => ({
  getPostBySlug: vi.fn(async () => ({ data: { post: null, _site: { faviconMetaTags: null } } })),
  getCategoryBySlug: vi.fn(async () => ({ data: { category: null, _site: { faviconMetaTags: null } } })),
  getAuthorBySlug: vi.fn(async () => ({ data: { author: null, _site: { faviconMetaTags: null } } })),
}));

// Page modules pull in the full PDP/PLP/CMS graph. Load them at file scope so
// Vitest's 5s per-test timeout is not spent on the cold import (pre-push flake).
const [
  { generateMetadata: generateProductMetadata },
  { generateMetadata: generateCollectionMetadata },
  { generateMetadata: generateCmsPageMetadata },
  { generateMetadata: generateBlogPostMetadata },
] = await Promise.all([
  import("@/app/[slug]/(site)/products/[handle]/page"),
  import("@/app/[slug]/(site)/collections/[handle]/page"),
  import("@/app/[slug]/(site)/[pageSlug]/page"),
  import("@/app/[slug]/(site)/blog/[postSlug]/page"),
]);

function assertMissMetadata(meta: Metadata, absoluteTitle: string) {
  expect(meta.title).toEqual({ absolute: absoluteTitle });
  expect(meta.robots).toBeUndefined();
  expect(meta.alternates?.canonical).toBeUndefined();
}

describe("generateMetadata miss paths", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("product PDP", () => {
    it("returns localized 404 metadata when product is missing (pt + en)", async () => {
      const pt = await generateProductMetadata({
        params: Promise.resolve({ slug: "pt", handle: "nao-existe-xyz" }),
      });
      assertMissMetadata(pt, "Página não encontrada");

      const en = await generateProductMetadata({
        params: Promise.resolve({ slug: "en", handle: "nao-existe" }),
      });
      assertMissMetadata(en, "Page not found");
    });

    it("uses DEFAULT locale when slug is not an app locale", async () => {
      const meta = await generateProductMetadata({
        params: Promise.resolve({ slug: "xx", handle: "x" }),
      });
      assertMissMetadata(meta, "Page not found");
    });
  });

  describe("collection PLP", () => {
    it("returns localized 404 metadata when collection is missing", async () => {
      const pt = await generateCollectionMetadata({
        params: Promise.resolve({ slug: "pt", handle: "nao-existe" }),
        searchParams: Promise.resolve({}),
      });
      assertMissMetadata(pt, "Página não encontrada");

      const en = await generateCollectionMetadata({
        params: Promise.resolve({ slug: "en", handle: "missing" }),
        searchParams: Promise.resolve({}),
      });
      assertMissMetadata(en, "Page not found");
    });
  });

  describe("CMS pageSlug", () => {
    it("returns localized 404 metadata when CMS page is missing", async () => {
      const pt = await generateCmsPageMetadata({
        params: Promise.resolve({ slug: "pt", pageSlug: "nao-existe" }),
        searchParams: Promise.resolve({}),
      });
      assertMissMetadata(pt, "Página não encontrada");

      const en = await generateCmsPageMetadata({
        params: Promise.resolve({ slug: "en", pageSlug: "does-not-exist" }),
        searchParams: Promise.resolve({}),
      });
      assertMissMetadata(en, "Page not found");
    });
  });

  describe("blog post", () => {
    it("returns localized 404 metadata when post is missing (not short Artigo · segment)", async () => {
      const pt = await generateBlogPostMetadata({
        params: Promise.resolve({ slug: "pt", postSlug: "nao-existe" }),
      });
      assertMissMetadata(pt, "Página não encontrada");

      const en = await generateBlogPostMetadata({
        params: Promise.resolve({ slug: "en", postSlug: "missing" }),
      });
      assertMissMetadata(en, "Page not found");
    });
  });
});
