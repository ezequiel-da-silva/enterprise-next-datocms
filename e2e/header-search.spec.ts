import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectNoSeriousA11yViolations } from "./a11y";

/**
 * Desktop header search combobox (lg+): ⌘/Ctrl K, arrow-key navigation via
 * `aria-activedescendant`, Escape / Tab closing. `/api/search` is mocked so the
 * assertions do not depend on Shopify / Dato content.
 */
const MOCK_PAYLOAD = {
  hits: [
    { id: "p1", title: "Snow guide", href: "/en/snow-guide", kind: "post" },
    { id: "p2", title: "About snow", href: "/en/about-snow", kind: "page" },
  ],
};

async function openHeaderSearch(page: Page): Promise<Locator> {
  await page.route("**/api/search**", (route) => route.fulfill({ json: MOCK_PAYLOAD }));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");
  await expect(page.locator("main#main-content")).toBeVisible();

  const combobox = page.getByRole("combobox", { name: /search term/i });
  test.skip((await combobox.count()) === 0, "header search disabled in CMS (showHeaderSearch)");
  await expect(combobox).toBeVisible();
  return combobox;
}

async function typeQuery(page: Page, combobox: Locator, value: string) {
  await combobox.fill(value);
  const listbox = page.getByRole("listbox", { name: /search suggestions/i });
  await expect(listbox).toBeVisible();
  await expect(listbox.getByRole("option")).toHaveCount(3);
  return listbox;
}

test.describe("header search combobox", () => {
  test("Ctrl/Cmd+K focuses the search input and opens the hint panel", async ({ page }) => {
    const combobox = await openHeaderSearch(page);
    await expect(async () => {
      await page.keyboard.press("ControlOrMeta+K");
      await expect(combobox).toBeFocused({ timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(page.locator('[data-ui-section="GlobalHeaderSearch"]')).toBeVisible();
  });

  test("ArrowDown/ArrowUp move aria-activedescendant through the options", async ({ page }) => {
    const combobox = await openHeaderSearch(page);
    await combobox.focus();
    const listbox = await typeQuery(page, combobox, "snow");
    const options = listbox.getByRole("option");

    await expect(combobox).toHaveAttribute("aria-expanded", "true");
    await expect(combobox).not.toHaveAttribute("aria-activedescendant", /.+/);

    await combobox.press("ArrowDown");
    const firstId = await options.nth(0).getAttribute("id");
    await expect(combobox).toHaveAttribute("aria-activedescendant", firstId!);
    await expect(options.nth(0)).toHaveAttribute("aria-selected", "true");

    await combobox.press("ArrowDown");
    await expect(combobox).toHaveAttribute(
      "aria-activedescendant",
      (await options.nth(1).getAttribute("id"))!,
    );

    await combobox.press("ArrowUp");
    await expect(combobox).toHaveAttribute("aria-activedescendant", firstId!);

    // Wraps from the first option back to the last one.
    await combobox.press("ArrowUp");
    await expect(combobox).toHaveAttribute(
      "aria-activedescendant",
      (await options.nth(2).getAttribute("id"))!,
    );
    await expect(combobox).toBeFocused();
  });

  test("Enter opens the active option", async ({ page }) => {
    const combobox = await openHeaderSearch(page);
    await combobox.focus();
    await typeQuery(page, combobox, "snow");
    await combobox.press("ArrowDown");
    await combobox.press("Enter");
    await page.waitForURL(/\/en\/snow-guide/);
  });

  test("Escape closes the popup and keeps focus on the input", async ({ page }) => {
    const combobox = await openHeaderSearch(page);
    await combobox.focus();
    const listbox = await typeQuery(page, combobox, "snow");
    await combobox.press("ArrowDown");

    await combobox.press("Escape");
    await expect(listbox).toBeHidden();
    await expect(combobox).toHaveAttribute("aria-expanded", "false");
    await expect(combobox).not.toHaveAttribute("aria-activedescendant", /.+/);
    await expect(combobox).toBeFocused();
  });

  test("open listbox has no serious a11y violations", async ({ page }) => {
    const combobox = await openHeaderSearch(page);
    await combobox.focus();
    await typeQuery(page, combobox, "snow");
    await combobox.press("ArrowDown");
    await expectNoSeriousA11yViolations(page);
  });

  test("Tab closes the popup without trapping focus", async ({ page }) => {
    const combobox = await openHeaderSearch(page);
    await combobox.focus();
    const listbox = await typeQuery(page, combobox, "snow");

    await combobox.press("Tab");
    await expect(listbox).toBeHidden();
    await expect(combobox).not.toBeFocused();
  });
});
