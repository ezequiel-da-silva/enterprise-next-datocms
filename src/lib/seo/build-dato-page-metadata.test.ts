import { describe, expect, it } from "vitest";
import {
  buildDatoPageMetadata,
  withCatalogListingNoIndex,
  withProductUnavailableNoIndex,
} from "@/lib/seo/build-dato-page-metadata";
import type { TitleMetaLinkTag } from "react-datocms/seo";

/** Simula o fallback global do Dato: título genérico igual para todas as páginas. */
const GLOBAL_FALLBACK_TAGS: TitleMetaLinkTag[] = [
  { tag: "title", content: "Homepage", attributes: null },
  { tag: "meta", content: null, attributes: { property: "og:title", content: "Homepage" } },
];

const EMPTY_SEO = {
  title: null,
  description: null,
  twitterCard: null,
  noIndex: null,
  image: null,
};

describe("buildDatoPageMetadata description fallback", () => {
  it("uses fallbackDescription when neither the SEO field nor the tags have one", () => {
    const meta = buildDatoPageMetadata({
      path: "/pt/products/wax",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
      fallbackDescription: "Descrição do site",
    });

    expect(meta.description).toBe("Descrição do site");
    expect(meta.openGraph?.description).toBe("Descrição do site");
  });

  it("keeps the SEO field description and the Dato tag description over the fallback", () => {
    const fromField = buildDatoPageMetadata({
      path: "/pt/products/wax",
      seoMetaTags: null,
      faviconMetaTags: null,
      seoSettingsSocial: { ...EMPTY_SEO, description: "Copy do produto" },
      fallbackDescription: "Descrição do site",
    });
    expect(fromField.description).toBe("Copy do produto");

    const fromTags = buildDatoPageMetadata({
      path: "/pt/products/wax",
      seoMetaTags: [{ tag: "meta", content: null, attributes: { name: "description", content: "Da tag" } }],
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
      fallbackDescription: "Descrição do site",
    });
    expect(fromTags.description).toBe("Da tag");
  });
});

describe("buildDatoPageMetadata title resolution", () => {
  it("prefers the record title over the Dato global fallback", () => {
    const meta = buildDatoPageMetadata({
      path: "/en/page-two",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
      fallbackTitle: "The page that exists just to be linked",
    });

    expect(meta.title).toBe("The page that exists just to be linked");
    expect(meta.openGraph?.title).toBe("The page that exists just to be linked");
  });

  it("keeps an explicit SEO field title over the record title", () => {
    const meta = buildDatoPageMetadata({
      path: "/en/page-two",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: { ...EMPTY_SEO, title: "Curated SEO title" },
      fallbackTitle: "The page that exists just to be linked",
    });

    expect(meta.title).toBe("Curated SEO title");
  });

  it("falls back to Dato tags when no record title is available", () => {
    const meta = buildDatoPageMetadata({
      path: "/en/page-two",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
    });

    expect(meta.title).toBe("Homepage");
  });

  it("ignores whitespace-only titles", () => {
    const meta = buildDatoPageMetadata({
      path: "/en/page-two",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: { ...EMPTY_SEO, title: "   " },
      fallbackTitle: "Record title",
    });

    expect(meta.title).toBe("Record title");
  });

  it("syncs seoSettingsSocial description and image to OG and Twitter", () => {
    const meta = buildDatoPageMetadata({
      path: "/en/page-two",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: {
        ...EMPTY_SEO,
        title: "Share title",
        description: "Share description",
        image: {
          url: "https://www.datocms-assets.com/og.jpg",
          alt: "OG",
          width: 1200,
          height: 630,
        },
      },
    });

    expect(meta.description).toBe("Share description");
    expect(meta.openGraph?.description).toBe("Share description");
    expect(meta.openGraph?.images).toEqual([
      {
        url: "https://www.datocms-assets.com/og.jpg",
        alt: "OG",
        width: 1200,
        height: 630,
      },
    ]);
    expect(meta.twitter).toMatchObject({
      title: "Share title",
      description: "Share description",
      images: ["https://www.datocms-assets.com/og.jpg"],
    });
  });

  it("sets og:locale:alternate from hreflang paths", () => {
    const meta = buildDatoPageMetadata({
      path: "/en/page-two",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
      hreflangPaths: {
        en: "/en/page-two",
        pt: "/pt/pagina-dois",
      },
    });

    expect(meta.openGraph?.locale).toBe("en_US");
    expect(meta.openGraph?.alternateLocale).toEqual(["pt_BR"]);
  });

  it("sets openGraph.url from the canonical path", () => {
    const meta = buildDatoPageMetadata({
      path: "/en/page-two",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
    });

    expect(meta.openGraph?.url).toMatch(/\/en\/page-two$/);
  });

  it("falls back to content or default OG image when SEO image is empty", () => {
    const meta = buildDatoPageMetadata({
      path: "/en/page-two",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
      fallbackTitle: "Record title",
      fallbackOgImage: "https://www.datocms-assets.com/hero.jpg",
    });

    expect(meta.openGraph?.images).toEqual([
      { url: "https://www.datocms-assets.com/hero.jpg", alt: "Record title" },
    ]);
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      images: ["https://www.datocms-assets.com/hero.jpg"],
    });
  });
});

describe("buildDatoPageMetadata openGraph.type", () => {
  it("defaults to website for CMS pages and locale homes (overrides Dato article tags)", () => {
    const articleTags: TitleMetaLinkTag[] = [
      ...GLOBAL_FALLBACK_TAGS,
      { tag: "meta", content: null, attributes: { property: "og:type", content: "article" } },
    ];
    for (const path of ["/en", "/pt/shop", "/es/products/wax"] as const) {
      const meta = buildDatoPageMetadata({
        path,
        seoMetaTags: articleTags,
        faviconMetaTags: null,
        seoSettingsSocial: EMPTY_SEO,
        fallbackTitle: "Page",
      });
      expect((meta.openGraph as { type?: string } | undefined)?.type).toBe("website");
    }
  });

  it("uses article only when openGraphType is passed (blog posts)", () => {
    const meta = buildDatoPageMetadata({
      path: "/pt/blog/floresta",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
      fallbackTitle: "Floresta",
      openGraphType: "article",
    });
    expect((meta.openGraph as { type?: string } | undefined)?.type).toBe("article");
  });

  it("emits og:type product via other on PDPs (Next openGraph.type has no product)", () => {
    const meta = buildDatoPageMetadata({
      path: "/pt/products/wax",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
      fallbackTitle: "Wax",
      openGraphType: "product",
    });
    expect((meta.openGraph as { type?: string } | undefined)?.type).toBeUndefined();
    expect(meta.other?.["og:type"]).toBe("product");
  });
});

describe("buildDatoPageMetadata og:image chain", () => {
  it("falls back to getDefaultOpenGraphImage (/og-default.png) when SEO and fallbackOgImage are empty", () => {
    const meta = buildDatoPageMetadata({
      path: "/es/page-two",
      seoMetaTags: GLOBAL_FALLBACK_TAGS,
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
      fallbackTitle: "Page two",
    });
    const images = meta.openGraph?.images;
    expect(Array.isArray(images) && images[0]).toBeTruthy();
    const url = Array.isArray(images) ? (images[0] as { url: string }).url : "";
    expect(url).toMatch(/\/og-default\.png$/);
  });
});

describe("withCatalogListingNoIndex", () => {
  it("sets noindex,follow and keeps the existing canonical", () => {
    const meta = buildDatoPageMetadata({
      path: "/en/collections/boards",
      seoMetaTags: null,
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
      fallbackTitle: "Boards",
    });
    const next = withCatalogListingNoIndex(meta);
    expect(next.robots).toEqual({
      index: false,
      follow: true,
      googleBot: { index: false, follow: true },
    });
    expect(next.alternates?.canonical).toBe(meta.alternates?.canonical);
  });
});

describe("withProductUnavailableNoIndex", () => {
  it("sets noindex,nofollow and keeps the existing canonical", () => {
    const meta = buildDatoPageMetadata({
      path: "/en/products/old-wax",
      seoMetaTags: null,
      faviconMetaTags: null,
      seoSettingsSocial: EMPTY_SEO,
      fallbackTitle: "Old wax",
    });
    const next = withProductUnavailableNoIndex(meta);
    expect(next.robots).toEqual({
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    });
    expect(next.alternates?.canonical).toBe(meta.alternates?.canonical);
  });
});
