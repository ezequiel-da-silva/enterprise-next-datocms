import AxeBuilder from "@axe-core/playwright";
import { expect, type BrowserContext, type Page, type TestType } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const BLOCKING_IMPACTS = new Set(["critical", "serious"]);

/** Fails on critical/serious WCAG 2.2 A/AA violations only; moderate/minor are left to audits. */
export async function expectNoSeriousA11yViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const blocking = violations.filter((v) => v.impact && BLOCKING_IMPACTS.has(v.impact));
  const report = blocking
    .map(
      (v) =>
        `[${v.impact}] ${v.id}: ${v.help} (${v.helpUrl})\n` +
        v.nodes.map((n) => `  - ${n.target.join(" ")}`).join("\n"),
    )
    .join("\n\n");
  expect(blocking, report).toEqual([]);
}

export type ColorScheme = "light" | "dark";
export const COLOR_SCHEMES: readonly ColorScheme[] = ["light", "dark"];

/**
 * Forces a theme for the current describe block: `colorScheme` media emulation plus the SSR
 * `nd-theme` cookie (the layout reads it, so the first paint already carries the right palette).
 * Call inside `test.describe`.
 */
export function useColorScheme(
  test: TestType<any, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  scheme: ColorScheme,
) {
  test.use({ colorScheme: scheme });
  test.beforeEach(async ({ context, baseURL }: { context: BrowserContext; baseURL?: string }) => {
    if (!baseURL) return;
    await context.addCookies([{ name: "nd-theme", value: scheme, url: baseURL }]);
  });
}