import { describe, expect, it } from "vitest";
import {
  brandChromeColors,
  buildThemeCssVariables,
  hexToHsl,
  hslToHex,
  hslToRgbApprox,
  themeConfig,
  type HslChannels,
} from "./theme.config";

function channel(value: number): number {
  const v = value / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function luminance(hsl: HslChannels): number {
  const { r, g, b } = hslToRgbApprox(hsl);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.x contrast ratio between two palette tokens (round-tripped through HSL). */
function contrast(a: HslChannels, b: HslChannels): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const { light, dark } = themeConfig.colors;

describe("hexToHsl", () => {
  it("round-trips hex values through HSL within 1/255 per channel", () => {
    for (const hex of ["#F8FAFC", "#4F46E5", "#818CF8", "#172554", "#FFFFFF", "#1E1B4B"]) {
      const rgb = hslToRgbApprox(hexToHsl(hex));
      const expected = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      expect(Math.abs(rgb.r - expected[0]!)).toBeLessThanOrEqual(1);
      expect(Math.abs(rgb.g - expected[1]!)).toBeLessThanOrEqual(1);
      expect(Math.abs(rgb.b - expected[2]!)).toBeLessThanOrEqual(1);
    }
  });

  it("rejects malformed values", () => {
    expect(() => hexToHsl("#fff")).toThrow();
  });
});

describe("palette contrast (60-30-10)", () => {
  it("light: structure and typography reach AAA on the 60% surfaces", () => {
    expect(contrast(light.foreground, light.background)).toBeGreaterThanOrEqual(7);
    expect(contrast(light.cardForeground, light.card)).toBeGreaterThanOrEqual(7);
    expect(contrast(light.mutedForeground, light.background)).toBeGreaterThanOrEqual(7);
    expect(contrast(light.mutedForeground, light.card)).toBeGreaterThanOrEqual(7);
    expect(contrast(light.secondaryForeground, light.secondary)).toBeGreaterThanOrEqual(7);
  });

  it("light: muted copy on muted surfaces and accent pairs pass AA", () => {
    expect(contrast(light.mutedForeground, light.muted)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(light.accentForeground, light.accent)).toBeGreaterThanOrEqual(7);
    expect(contrast(light.foreground, light.accent)).toBeGreaterThanOrEqual(7);
    expect(contrast(light.mutedForeground, light.accent)).toBeGreaterThanOrEqual(4.5);
  });

  it("light: indigo CTA is AA (hover AAA), brand text passes AA, focus ring is visible", () => {
    expect(contrast(light.primaryForeground, light.primary)).toBeGreaterThanOrEqual(6);
    expect(contrast(light.primary, light.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(light.primary, light.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(light.primaryForeground, light.primaryHover)).toBeGreaterThanOrEqual(7);
    expect(contrast(light.ring, light.background)).toBeGreaterThanOrEqual(3);
    expect(contrast(light.ring, light.card)).toBeGreaterThanOrEqual(3);
  });

  it("dark: typography and structure pass AAA/AA on surfaces", () => {
    expect(contrast(dark.foreground, dark.background)).toBeGreaterThanOrEqual(7);
    expect(contrast(dark.cardForeground, dark.card)).toBeGreaterThanOrEqual(7);
    expect(contrast(dark.mutedForeground, dark.background)).toBeGreaterThanOrEqual(7);
    expect(contrast(dark.mutedForeground, dark.card)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.mutedForeground, dark.muted)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.secondaryForeground, dark.secondary)).toBeGreaterThanOrEqual(7);
  });

  it("dark: indigo is AA as a fill and as text, and accent pairs pass", () => {
    expect(contrast(dark.primaryForeground, dark.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.primaryForeground, dark.primaryHover)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.primary, dark.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.primary, dark.card)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.accentForeground, dark.accent)).toBeGreaterThanOrEqual(7);
    expect(contrast(dark.ring, dark.background)).toBeGreaterThanOrEqual(3);
    expect(contrast(dark.ring, dark.card)).toBeGreaterThanOrEqual(3);
    expect(contrast(dark.primary, dark.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.mutedForeground, dark.accent)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps destructive pairs readable in both schemes", () => {
    expect(contrast(light.destructive, light.card)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(dark.destructive, dark.card)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("buildThemeCssVariables", () => {
  const css = buildThemeCssVariables();

  it("emits the new semantic tokens for both schemes", () => {
    for (const token of [
      "--palette-popover:",
      "--palette-popover-foreground:",
      "--palette-input:",
      "--palette-secondary:",
      "--palette-secondary-foreground:",
      "--palette-primary-hover:",
    ]) {
      expect(css.split(token).length - 1).toBeGreaterThanOrEqual(3); // light + dark + media
    }
  });

  it("keeps every light token defined in dark (no orphan variables)", () => {
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
  });
});

describe("brandChromeColors", () => {
  it("derives hex from themeConfig without duplicating literals elsewhere", () => {
    expect(brandChromeColors.lightBackground).toBe(hslToHex(light.background));
    expect(brandChromeColors.darkBackground).toBe(hslToHex(dark.background));
    expect(brandChromeColors.darkCard).toBe(hslToHex(dark.card));
    expect(brandChromeColors.darkPrimary).toMatch(/^#[0-9A-F]{6}$/);
  });
});
