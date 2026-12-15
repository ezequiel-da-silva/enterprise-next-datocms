import { beforeEach, describe, expect, it, vi } from "vitest";

const datocmsFetch = vi.fn();
vi.mock("@/infra/datocms/client", () => ({
  datocmsFetch: (...args: unknown[]) => datocmsFetch(...args),
}));

const HOMES = ["https://example.com/en", "https://example.com/pt", "https://example.com/es"];

function emptyBuckets() {
  return {
    pagesEn: [],
    pagesPtBR: [],
    pagesEs: [],
    postsEn: [],
    postsPtBR: [],
    postsEs: [],
    authorsEn: [],
    authorsPtBR: [],
    authorsEs: [],
    categoriesEn: [],
    categoriesPtBR: [],
    categoriesEs: [],
  };
}

beforeEach(() => {
  datocmsFetch.mockReset();
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.com");
});

async function loadEntries() {
  vi.resetModules();
  const sitemap = await import("./get-sitemap");
  return sitemap.getSitemapEntries();
}

describe("getSitemapEntries", () => {
  it("returns the three locale homes when the catalog query errors", async () => {
    datocmsFetch.mockResolvedValue({ errors: [{ message: "down" }] });

    const entries = await loadEntries();

    expect(entries.map((entry) => entry.url)).toEqual(HOMES);
  });

  it("returns the three locale homes when building the catalog throws", async () => {
    datocmsFetch.mockImplementation(() => {
      throw new Error("sitemap boom");
    });

    const entries = await loadEntries();

    expect(entries.map((entry) => entry.url)).toEqual(HOMES);
  });

  it("keeps a page when _updatedAt is not a date", async () => {
    datocmsFetch.mockResolvedValueOnce({
      data: {
        ...emptyBuckets(),
        pagesEn: [
          {
            id: "p-about",
            slug: "about",
            _updatedAt: "not-a-date",
            seoSettingsSocial: { noIndex: false },
            _allSlugLocales: [
              { locale: "en", value: "about" },
              { locale: "pt_BR", value: "about" },
              { locale: "es", value: "about" },
            ],
          },
        ],
      },
    });
    datocmsFetch.mockResolvedValue({ errors: [{ message: "skip" }] });

    const entries = await loadEntries();
    const about = entries.find((entry) => entry.url === "https://example.com/en/about");

    expect(about?.lastModified).toBeInstanceOf(Date);
    expect(Number.isNaN((about?.lastModified as Date).getTime())).toBe(false);
    expect(about?.alternates?.languages?.["pt-BR"]).toBe("https://example.com/pt/about");
  });

  it("omits search aliases and demo pages in every locale", async () => {
    datocmsFetch.mockResolvedValueOnce({
      data: {
        ...emptyBuckets(),
        pagesEn: [
          {
            id: "p-about",
            slug: "about",
            _updatedAt: "2024-01-01T00:00:00.000Z",
            seoSettingsSocial: { noIndex: false },
            _allSlugLocales: [
              { locale: "en", value: "about" },
              { locale: "pt_BR", value: "about" },
            ],
          },
          {
            id: "p-search",
            slug: "search",
            _updatedAt: "2024-01-01T00:00:00.000Z",
            seoSettingsSocial: { noIndex: false },
            _allSlugLocales: [
              { locale: "en", value: "search" },
              { locale: "pt_BR", value: "pesquisar" },
              { locale: "es", value: "buscar" },
            ],
          },
          {
            id: "p-demo",
            slug: "page-two",
            _updatedAt: "2024-01-01T00:00:00.000Z",
            seoSettingsSocial: { noIndex: false },
            _allSlugLocales: [
              { locale: "en", value: "page-two" },
              { locale: "pt_BR", value: "pagina-dois" },
              { locale: "es", value: "pagina-dos" },
            ],
          },
        ],
        pagesPtBR: [
          {
            id: "p-busca",
            slug: "busca",
            _updatedAt: "2024-01-01T00:00:00.000Z",
            seoSettingsSocial: { noIndex: false },
            _allSlugLocales: [{ locale: "pt_BR", value: "busca" }],
          },
        ],
      },
    });
    datocmsFetch.mockResolvedValue({ errors: [{ message: "skip" }] });

    const entries = await loadEntries();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain("https://example.com/en/about");
    expect(urls.some((url) => /\/(search|busca|busqueda|buscar|pesquisar)(\/|$)/.test(url))).toBe(
      false,
    );
    expect(urls.some((url) => /page-two|pagina-dois|pagina-dos/.test(url))).toBe(false);
  });

  it("uses localized CMS slugs in hreflang alternates (shop ↔ loja ↔ tienda)", async () => {
    datocmsFetch.mockResolvedValueOnce({
      data: {
        ...emptyBuckets(),
        pagesEn: [
          {
            id: "p-shop",
            slug: "shop",
            _updatedAt: "2024-06-01T00:00:00.000Z",
            seoSettingsSocial: { noIndex: false },
            _allSlugLocales: [
              { locale: "en", value: "shop" },
              { locale: "pt_BR", value: "loja" },
              { locale: "es", value: "tienda" },
            ],
          },
        ],
        pagesPtBR: [
          {
            id: "p-shop",
            slug: "loja",
            _updatedAt: "2024-06-02T00:00:00.000Z",
            seoSettingsSocial: { noIndex: false },
            _allSlugLocales: [
              { locale: "en", value: "shop" },
              { locale: "pt_BR", value: "loja" },
              { locale: "es", value: "tienda" },
            ],
          },
        ],
        pagesEs: [
          {
            id: "p-shop",
            slug: "tienda",
            _updatedAt: "2024-06-01T00:00:00.000Z",
            seoSettingsSocial: { noIndex: false },
            _allSlugLocales: [
              { locale: "en", value: "shop" },
              { locale: "pt_BR", value: "loja" },
              { locale: "es", value: "tienda" },
            ],
          },
        ],
      },
    });
    datocmsFetch.mockResolvedValue({ errors: [{ message: "skip" }] });

    const entries = await loadEntries();
    const shopEn = entries.find((e) => e.url === "https://example.com/en/shop");
    const langs = shopEn?.alternates?.languages ?? {};

    expect(shopEn).toBeTruthy();
    expect(langs.en).toBe("https://example.com/en/shop");
    expect(langs["pt-BR"]).toBe("https://example.com/pt/loja");
    expect(langs.es).toBe("https://example.com/es/tienda");
    expect(entries.some((e) => e.url === "https://example.com/pt/shop")).toBe(false);
    expect(entries.some((e) => e.url === "https://example.com/en/loja")).toBe(false);
    expect(entries.map((e) => e.url)).toEqual(
      expect.arrayContaining([
        "https://example.com/en/shop",
        "https://example.com/pt/loja",
        "https://example.com/es/tienda",
      ]),
    );
  });

  it("omits ARCHIVED and DRAFT products from the sitemap", async () => {
    datocmsFetch
      .mockResolvedValueOnce({ data: emptyBuckets() })
      .mockResolvedValueOnce({ data: { allLegalPages: [] } })
      .mockResolvedValueOnce({
        data: {
          allProductPages: [
            {
              shopifyHandle: "active-wax",
              shopifyStatus: "ACTIVE",
              _updatedAt: "2024-01-01T00:00:00.000Z",
            },
            {
              shopifyHandle: "old-wax",
              shopifyStatus: "ARCHIVED",
              _updatedAt: "2024-01-01T00:00:00.000Z",
            },
            {
              shopifyHandle: "draft-wax",
              shopifyStatus: "DRAFT",
              _updatedAt: "2024-01-01T00:00:00.000Z",
            },
          ],
        },
      })
      .mockResolvedValue({ errors: [{ message: "skip" }] });

    const entries = await loadEntries();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain("https://example.com/en/products/active-wax");
    expect(urls.some((url) => url.includes("/products/old-wax"))).toBe(false);
    expect(urls.some((url) => url.includes("/products/draft-wax"))).toBe(false);
  });
});
