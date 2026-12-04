import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectNoSeriousA11yViolations, useColorScheme } from "./a11y";

/**
 * Header search combobox: ⌘/Ctrl K, arrow-key navigation via `aria-activedescendant`,
 * Escape / Tab closing, idle (popular) state, term highlight, zero-result recovery and the
 * mobile drawer. `/api/search` is mocked so assertions do not depend on Shopify / Dato content.
 */
const MOCK_PAYLOAD = {
  hits: [
    { id: "p1", title: "Snow guide", href: "/en/snow-guide", kind: "post" },
    { id: "p2", title: "About snow", href: "/en/about-snow", kind: "page" },
  ],
};

const RECOVERY = {
  products: [
    {
      id: "top-board",
      title: "Top board",
      href: "/en/products/top-board",
      kind: "product",
      product: {
        handle: "top-board",
        title: "Top board",
        availableForSale: true,
        featuredImage: null,
        hoverImage: null,
        badge: null,
        priceRange: { minVariantPrice: { amount: "199.00", currencyCode: "USD" } },
        compareAtPrice: null,
        sizes: [],
      },
    },
  ],
  href: "/en/products",
};

async function mockSearchApi(page: Page) {
  await page.route("**/api/search**", (route) => {
    const q = new URL(route.request().url()).searchParams.get("q") ?? "";
    if (q === "" || q.startsWith("zzz")) {
      return route.fulfill({ json: { hits: [], recovery: RECOVERY } });
    }
    return route.fulfill({ json: MOCK_PAYLOAD });
  });
}

async function openHeaderSearch(page: Page): Promise<Locator> {
  await mockSearchApi(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");
  await expect(page.locator("main#main-content")).toBeVisible();

  const combobox = page.getByRole("combobox", { name: /search term/i });
  test.skip((await combobox.count()) === 0, "header search disabled in CMS (showHeaderSearch)");
  await expect(combobox).toBeVisible();
  return combobox;
}

async function typeQuery(page: Page, combobox: Locator, value: string, options = 3) {
  await combobox.fill(value);
  const listbox = page.getByRole("listbox", { name: /search suggestions/i });
  await expect(listbox).toBeVisible();
  await expect(listbox.getByRole("option")).toHaveCount(options);
  return listbox;
}

test.describe("header search combobox", () => {
  test("Ctrl/Cmd+K focuses the search input and opens the panel", async ({ page }) => {
    const combobox = await openHeaderSearch(page);
    await expect(async () => {
      await page.keyboard.press("ControlOrMeta+K");
      await expect(combobox).toBeFocused({ timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(page.locator('[data-ui-section="GlobalHeaderSearch"]')).toBeVisible();
  });

  test("empty query shows popular products that are keyboard-navigable", async ({ page }) => {
    const combobox = await openHeaderSearch(page);
    await combobox.focus();
    const listbox = page.getByRole("listbox", { name: /search suggestions/i });
    await expect(listbox).toBeVisible();
    await expect(listbox.getByRole("group", { name: /popular right now/i })).toBeVisible();
    await expect(listbox.getByRole("option")).toHaveCount(2); // 1 product + "Browse all products"

    await combobox.press("ArrowDown");
    const first = listbox.getByRole("option").first();
    await expect(first).toHaveAttribute("aria-selected", "true");
    await expect(combobox).toHaveAttribute("aria-activedescendant", (await first.getAttribute("id"))!);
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

  test("highlights the typed term in option titles", async ({ page }) => {
    const combobox = await openHeaderSearch(page);
    await combobox.focus();
    const listbox = await typeQuery(page, combobox, "snow");
    const marks = listbox.locator("mark");
    await expect(marks.first()).toBeVisible();
    await expect(marks.first()).toHaveText(/snow/i);
  });

  test("zero results show recovery options", async ({ page }) => {
    const combobox = await openHeaderSearch(page);
    await combobox.focus();
    await combobox.fill("zzzzzz");
    await expect(page.getByRole("status").filter({ hasText: /no results/i })).toBeVisible();
    const listbox = page.getByRole("listbox", { name: /search suggestions/i });
    await expect(listbox.getByRole("option")).toHaveCount(2);
    await expect(listbox.getByRole("option", { name: /top board/i })).toBeVisible();
    await expect(listbox.getByRole("option", { name: /browse all products/i })).toBeVisible();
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

  test.describe("dark theme", () => {
    useColorScheme(test, "dark");

    test("open listbox has no serious a11y violations (dark)", async ({ page }) => {
      const combobox = await openHeaderSearch(page);
      await combobox.focus();
      await typeQuery(page, combobox, "snow");
      await combobox.press("ArrowDown");
      await expect(page.locator("html")).toHaveClass(/dark/);
      await expectNoSeriousA11yViolations(page);
    });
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

test.describe("mobile drawer search", () => {
  test("shows live suggestions inside the drawer and closes it on navigation", async ({ page }) => {
    await mockSearchApi(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en");
    await expect(page.locator("main#main-content")).toBeVisible();

    const openMenu = page.getByRole("button", { name: /open menu/i });
    test.skip((await openMenu.count()) === 0, "mobile menu unavailable");
    await openMenu.click();

    const combobox = page.getByRole("combobox", { name: /search term/i });
    test.skip((await combobox.count()) === 0, "header search disabled in CMS (showHeaderSearch)");
    await expect(combobox).toBeVisible();

    const listbox = await typeQuery(page, combobox, "snow");
    await expect(page.locator('[data-ui-section="MobileMenuSearch"]')).toBeVisible();

    // First Escape closes only the suggestions; the drawer stays open.
    await combobox.press("Escape");
    await expect(listbox).toBeHidden();
    await expect(combobox).toBeVisible();

    await combobox.fill("snow ");
    await combobox.fill("snow");
    await expect(listbox).toBeVisible();
    await listbox.getByRole("option").first().click();
    await page.waitForURL(/\/en\/snow-guide/);
    await expect(combobox).toBeHidden();
  });
});
