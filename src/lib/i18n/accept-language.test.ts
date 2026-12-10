import { describe, expect, it } from "vitest";
import { localeFromAcceptLanguage } from "./accept-language";

describe("localeFromAcceptLanguage", () => {
  it("defaults when header missing", () => {
    expect(localeFromAcceptLanguage(null)).toBe("en");
    expect(localeFromAcceptLanguage("")).toBe("en");
  });

  it("maps pt and pt-BR to pt", () => {
    expect(localeFromAcceptLanguage("pt-BR,pt;q=0.9,en;q=0.8")).toBe("pt");
    expect(localeFromAcceptLanguage("pt")).toBe("pt");
  });

  it("maps es to es", () => {
    expect(localeFromAcceptLanguage("es-ES,es;q=0.9")).toBe("es");
  });

  it("respects q-order over declaration order", () => {
    expect(localeFromAcceptLanguage("en;q=0.8,pt-BR;q=0.9")).toBe("pt");
  });

  it("falls back to en for unrelated languages", () => {
    expect(localeFromAcceptLanguage("fr-FR,fr;q=0.9")).toBe("en");
  });
});
