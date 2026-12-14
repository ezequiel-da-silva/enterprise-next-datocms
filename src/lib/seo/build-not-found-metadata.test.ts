import { describe, expect, it } from "vitest";
import { buildNotFoundMetadata } from "@/lib/seo/build-not-found-metadata";

describe("buildNotFoundMetadata", () => {
  it("uses absolute localized title, noindex, and omitCanonical", () => {
    const pt = buildNotFoundMetadata("pt");
    expect(pt.title).toEqual({ absolute: "Página não encontrada" });
    expect(pt.robots).toEqual({ index: false, follow: false });
    expect(pt.alternates?.canonical).toBeUndefined();
    expect(pt.description).toMatch(/não deve ser indexada/i);

    const en = buildNotFoundMetadata("en");
    expect(en.title).toEqual({ absolute: "Page not found" });

    const es = buildNotFoundMetadata("es");
    expect(es.title).toEqual({ absolute: "Página no encontrada" });
  });
});
