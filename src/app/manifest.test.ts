import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/infra/datocms/get-site-seo", () => ({
  getSiteSeo: vi.fn(async () => ({ data: null })),
  pickSiteSeo: vi.fn(() => null),
}));
vi.mock("@/lib/seo/site-config", () => ({
  getSiteBaseUrl: vi.fn(() => "https://example.com"),
  getSiteName: vi.fn(() => "Example"),
}));
vi.mock("@/lib/seo/site-identity", () => ({
  buildSiteIdentity: vi.fn(() => ({
    siteName: "Example Shop",
    description: "Demo storefront",
  })),
}));

describe("manifest", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses /pt start_url and 192/512 maskable icons without flipping DEFAULT_APP_LOCALE", async () => {
    const { DEFAULT_APP_LOCALE } = await import("@/constants/i18n");
    expect(DEFAULT_APP_LOCALE).toBe("en");

    const manifest = (await import("@/app/manifest")).default;
    const result = await manifest();

    expect(result.start_url).toBe("/pt");
    expect(result.lang).toBe("pt-BR");
    expect(result.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          src: "https://example.com/pwa-icon/192",
          sizes: "192x192",
          purpose: "maskable",
        }),
        expect.objectContaining({
          src: "https://example.com/pwa-icon/512",
          sizes: "512x512",
          purpose: "maskable",
        }),
        expect.objectContaining({
          src: "https://example.com/pwa-icon/192",
          sizes: "192x192",
          purpose: "any",
        }),
        expect.objectContaining({
          src: "https://example.com/pwa-icon/512",
          sizes: "512x512",
          purpose: "any",
        }),
      ]),
    );
  });
});