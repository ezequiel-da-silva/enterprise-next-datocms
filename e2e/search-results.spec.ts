import { expect, test, type Page } from "@playwright/test";
import { expectNoSeriousA11yViolations } from "./a11y";

/** Submitting the header search lands on the CMS results page (`?q=`), noindex, accessible. */
async function submitFromHeader(page: Page, term: string) {
  // Keep the live preview deterministic; the results page itself is rendered by the real server.
  await page.route("**/api/search**", (route) =>
    route.fulfill({ json: { hits: [] } }),
  );
  await page.addInitScript(() => {
    const events: unknown[][] = [];
    (window as unknown as { __gaEvents: unknown[][] }).__gaEvents = events;
    (window as unknown as { gtag: (...args: unknown[]) => void }).gtag = (...args) => {
      events.push(args);
    };
  });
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

    await expect
      .poll(async () =>
        page.evaluate(
          () => (window as unknown as { __gaEvents?: unknown[][] }).__gaEvents ?? [],
        ),
      )
      .toContainEqual(["event", "search", { search_term: term, results_count: 0 }]);
  });
});
