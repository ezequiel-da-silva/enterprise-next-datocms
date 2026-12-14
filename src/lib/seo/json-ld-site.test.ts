import { describe, expect, it } from "vitest";
import { buildSiteJsonLdGraph } from "@/lib/seo/json-ld-site";
import { buildSiteIdentity } from "@/lib/seo/site-identity";

describe("buildSiteJsonLdGraph", () => {
  it("lists every app language on WebSite and uses identity logo/sameAs", () => {
    const identity = buildSiteIdentity({
      seo: { siteName: "Acme" },
      logoUrl: "https://www.datocms-assets.com/logo.png",
      socialLinks: [{ url: "https://github.com/acme" }],
    });
    const graph = buildSiteJsonLdGraph(identity);
    const website = graph.find((node) => node["@type"] === "WebSite");
    const org = graph.find((node) => node["@type"] === "Organization");
    expect(website?.inLanguage).toEqual(["en", "pt-BR", "es"]);
    expect(website?.availableLanguage).toEqual(["en", "pt-BR", "es"]);
    expect(website?.name).toBe("Acme");
    expect(org?.name).toBe("Acme");
    expect(org?.logo).toEqual({ "@type": "ImageObject", url: "https://www.datocms-assets.com/logo.png" });
    expect(org?.sameAs).toEqual(["https://github.com/acme"]);
    const action = website?.potentialAction as { target?: { urlTemplate?: string } };
    expect(action?.target?.urlTemplate).toBe("http://localhost:3000/busca?q={search_term_string}");
  });

  it("points SearchAction at the configured CMS search path", () => {
    const identity = buildSiteIdentity({ seo: { siteName: "Acme" } });
    const graph = buildSiteJsonLdGraph(identity, "/en/search");
    const website = graph.find((node) => node["@type"] === "WebSite");
    const action = website?.potentialAction as { target?: { urlTemplate?: string } };
    expect(action?.target?.urlTemplate).toBe("http://localhost:3000/en/search?q={search_term_string}");
  });

  it("emits legalName, taxID, address, contactPoint when legal fields are set", () => {
    const identity = buildSiteIdentity({
      seo: { siteName: "Acme" },
      legal: {
        legalName: "Acme Comércio Ltda",
        taxId: "12.345.678/0001-90",
        address: "Rua Exemplo, 100\nSão Paulo, SP",
        supportEmail: "ajuda@acme.test",
        supportPhone: "+55 11 4000-0000",
        sameAs: ["https://instagram.com/acme"],
      },
    });
    const org = buildSiteJsonLdGraph(identity).find((node) => node["@type"] === "Organization");
    expect(org?.legalName).toBe("Acme Comércio Ltda");
    expect(org?.taxID).toBe("12.345.678/0001-90");
    expect(org?.address).toEqual({
      "@type": "PostalAddress",
      streetAddress: "Rua Exemplo, 100\nSão Paulo, SP",
    });
    expect(org?.contactPoint).toEqual({
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "ajuda@acme.test",
      telephone: "+55 11 4000-0000",
    });
    expect(org?.sameAs).toContain("https://instagram.com/acme");
  });

  it("omits legal keys when global_setting fields are empty", () => {
    const identity = buildSiteIdentity({
      seo: { siteName: "Acme" },
      legal: { sameAs: [] },
    });
    const org = buildSiteJsonLdGraph(identity).find((node) => node["@type"] === "Organization");
    expect(org?.legalName).toBeUndefined();
    expect(org?.taxID).toBeUndefined();
    expect(org?.address).toBeUndefined();
    expect(org?.contactPoint).toBeUndefined();
  });
});
