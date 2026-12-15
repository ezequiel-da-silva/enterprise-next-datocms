import { describe, expect, it } from "vitest";
import { buildNotFoundMetadata } from "@/lib/seo/build-not-found-metadata";

describe("buildNotFoundMetadata", () => {
  it("uses absolute localized title, omits robots and canonical", () => {
    const pt = buildNotFoundMetadata("pt");
    expect(pt.title).toEqual({ absolute: "Página não encontrada" });
    expect(pt.robots).toBeUndefined();
    expect(pt.alternates?.canonical).toBeUndefined();
    expect(pt.description).toMatch(/não deve ser indexada/i);

    const en = buildNotFoundMetadata("en");
    expect(en.title).toEqual({ absolute: "Page not found" });
    expect(en.robots).toBeUndefined();

    const es = buildNotFoundMetadata("es");
    expect(es.title).toEqual({ absolute: "Página no encontrada" });
    expect(es.robots).toBeUndefined();
  });
});
