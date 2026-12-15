import { describe, expect, it } from "vitest";
import { appLocaleFromParam, isAppLocale } from "./i18n";

describe("isAppLocale / appLocaleFromParam", () => {
  it("accepts supported locales", () => {
    expect(isAppLocale("en")).toBe(true);
    expect(isAppLocale("pt")).toBe(true);
    expect(isAppLocale("es")).toBe(true);
    expect(appLocaleFromParam("en")).toBe("en");
    expect(appLocaleFromParam("pt")).toBe("pt");
    expect(appLocaleFromParam("es")).toBe("es");
  });

  it("rejects invalid locale segments", () => {
    expect(isAppLocale("xx")).toBe(false);
    expect(appLocaleFromParam("xx")).toBeNull();
    expect(appLocaleFromParam("en-US")).toBeNull();
    expect(appLocaleFromParam("")).toBeNull();
  });
});
