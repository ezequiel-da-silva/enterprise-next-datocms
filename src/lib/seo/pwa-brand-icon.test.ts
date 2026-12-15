import { describe, expect, it } from "vitest";
import { isPwaIconSize, PWA_ICON_SIZES } from "@/lib/seo/pwa-brand-icon";

describe("pwa-brand-icon", () => {
  it("accepts 192 and 512 only", () => {
    expect(PWA_ICON_SIZES).toEqual([192, 512]);
    expect(isPwaIconSize("192")).toBe(true);
    expect(isPwaIconSize("512")).toBe(true);
    expect(isPwaIconSize("180")).toBe(false);
    expect(isPwaIconSize("32")).toBe(false);
    expect(isPwaIconSize("")).toBe(false);
  });
});