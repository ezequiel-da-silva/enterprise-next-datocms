import { expect, test, type Page } from "@playwright/test";
import { expectNoSeriousA11yViolations } from "./a11y";

/**
 * Stub gtag + dataLayer before any page script. Uses a setter so the consent-gated
 * GA bootstrap (`function gtag(){dataLayer.push...}`) still records into `__gaEvents`.
 */
async function installGaCapture(page: Page) {
  await page.addInitScript(() => {
    const events: unknown[][] = [];
    (window as unknown as { __gaEvents: unknown[][] }).__gaEvents = events;
    const record = (args: ArrayLike<unknown>) => {
      events.push(Array.from(args));
    };
    let impl = (...args: unknown[]) => record(args);
    Object.defineProperty(window, "gtag", {
      configurable: true,
      enumerable: true,
      get: () => impl,
      set(fn: unknown) {
        impl = (...args: unknown[]) => {
          record(args);
          if (typeof fn === "function") return (fn as (...inner: unknown[]) => unknown)(...args);
        };
      },
    });
    const layer: unknown[] = [];
    const push = layer.push.bind(layer);
    layer.push = (...args: unknown[]) => {
      for (const arg of args) {
        if (arg && typeof arg === "object") {
          const list = Array.from(arg as ArrayLike<unknown>);
          if (list[0] === "event") record(list);
        }
      }
      return push(...args);
    };
    (window as unknown as { dataLayer: unknown[] }).dataLayer = layer;
  });
}

/** `gtagSafe` only fires when `nd-consent=v1:granted` is on the page origin. */
async function grantAnalyticsConsent(page: Page) {
  const base = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
  const { hostname, protocol } = new URL(base);
  await page.context().addCookies([
    {
      name: "nd-consent",
      value: "v1:granted",
      domain: hostname,
      path: "/",
      secure: protocol === "https:",
    },
  ]);
}

/** Submitting the header search lands on the CMS results page (`?q=`), noindex, accessible. */
async function submitFromHeader(page: Page, term: string) {
  // Keep the live preview deterministic; the results page itself is rendered by the real server.
  await page.route("**/api/search**", (route) =>
    route.fulfill({ json: { hits: [] } }),
  );
  await grantAnalyticsConsent(page);
  await installGaCapture(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");
  await expect(page.locator("main#main-content")).toBeVisible();

  const combobox = page.getByRole("combobox", { name: /search term/i });
  test.skip((await combobox.count()) === 0, "header search disabled in CMS (showHeaderSearch)");
  await combobox.fill(term);
  await combobox.press("Enter");
}

test.describe("search results page", () => {
  test("header submit opens ?q= results, noindex, no serious a11y violations", async ({ page }) => {
    await submitFromHeader(page, "snow");
    await page.waitForURL(/[?&]q=snow/);
    await expect(page.locator("main#main-content")).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
    await expectNoSeriousA11yViolations(page);
  });

  test("a term with no matches shows the recovery block and a GA4 search event", async ({ page }) => {
    const term = "zzzxqjv";
    await submitFromHeader(page, term);
    await page.waitForURL(new RegExp(`[?&]q=${term}`));
    // Scoped to <main>: the header search listbox can show the same "No results for" copy.
    await expect(page.getByRole("main").getByText(/no results for/i).first()).toBeVisible();
    await expect(page.locator(`[data-ga-search-tracker="${term}:0"]`)).toHaveCount(1);

    await expect
      .poll(
        async () =>
          page.evaluate(
            () => (window as unknown as { __gaEvents?: unknown[][] }).__gaEvents ?? [],
          ),
        { timeout: 15_000 },
      )
      .toContainEqual(["event", "search", { search_term: term, results_count: 0 }]);
  });
});