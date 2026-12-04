import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

/**
 * PDP buy box: quantity/volume wiring (desktop) and the mobile first fold (390×844). Uses the
 * first product in `sitemap.xml`; each test skips when the data it needs (cart flag, 2+ media,
 * related products) is not present on that product.
 */
async function productPath(request: APIRequestContext): Promise<string | null> {
  const res = await request.get("/sitemap.xml");
  const xml = res.ok() ? await res.text() : "";
  const loc = xml.match(/<loc>([^<]*\/products\/[^<]+)<\/loc>/)?.[1];
  return loc ? new URL(loc).pathname : null;
}

const ADD_TO_CART = 'form:has(input[name="variantId"]) button[type="submit"]';

async function openProduct(page: Page, request: APIRequestContext) {
  const path = await productPath(request);
  test.skip(!path, "no product URL in sitemap.xml");
  await page.goto(path!);
  await expect(page.locator("main#main-content")).toBeVisible();
}

test.describe("PDP buy box (desktop)", () => {
  test("volume card and stepper drive the quantity", async ({ page, request }) => {
    await openProduct(page, request);
    const stepper = page.getByRole("group").filter({ has: page.locator('input[type="number"]') }).first();
    test.skip((await stepper.count()) === 0, "cart disabled — no quantity stepper");
    const input = stepper.locator('input[type="number"]');
    await expect(input).toHaveValue("1");

    await stepper.getByRole("button", { name: /increase|aumentar|más|mais/i }).click();
    await expect(input).toHaveValue("2");

    const volume = page.locator('[data-ui-section="PdpVolumeB2bSelector"]');
    const card = volume.getByRole("button").nth(1); // second tier (3+), unpressed at qty 2
    await card.click();
    await expect(card).toHaveAttribute("aria-pressed", "true");
    const qty = Number(await input.inputValue());
    expect(qty).toBeGreaterThan(1);

    // The hidden form field posted by Add to cart carries the same quantity.
    await expect(page.locator('form:has(input[name="variantId"]) input[name="quantity"]').first()).toHaveValue(
      String(qty),
    );
  });

  test("specs and size guide are open cards side by side", async ({ page, request }) => {
    await openProduct(page, request);
    const specs = page.locator("#product-specs");
    const guide = page.locator("#product-size-guide");
    test.skip((await specs.count()) === 0 || (await guide.count()) === 0, "product has no specs/size chart");
    await expect(guide).toHaveJSProperty("open", true);
    const [a, b] = await Promise.all([specs.boundingBox(), guide.boundingBox()]);
    expect(a && b && Math.abs(a.y - b.y) < 2).toBeTruthy();
  });

  test("rating summary links to the reviews heading", async ({ page, request }) => {
    await openProduct(page, request);
    const rating = page.getByTestId("pdp-rating-summary");
    test.skip((await rating.count()) === 0, "product has no reviews");
    await expect(rating).toHaveAttribute("href", "#product-reviews-heading");
  });
});

test.describe("PDP mobile (390×844)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("title, price and Add to cart fit in the first fold", async ({ page, request }) => {
    await openProduct(page, request);
    const cta = page.locator(ADD_TO_CART).first();
    test.skip((await cta.count()) === 0, "cart disabled — no Add to cart");
    await expect(page.locator("h1")).toBeInViewport();
    const box = await cta.boundingBox();
    expect(box, "Add to cart is rendered").not.toBeNull();
    expect(box!.y + box!.height, "Add to cart bottom is above the 844px fold").toBeLessThanOrEqual(844);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });

  test("size guide starts closed and opens from the pill", async ({ page, request }) => {
    await openProduct(page, request);
    const guide = page.locator("#product-size-guide");
    test.skip((await guide.count()) === 0, "product has no size chart");
    await expect(guide).toHaveJSProperty("open", false);
    await page.locator('a[href="#product-size-guide"]').first().click();
    await expect(guide).toHaveJSProperty("open", true);
  });

  test("gallery shows a 1 / N indicator when there are 2+ media", async ({ page, request }) => {
    await openProduct(page, request);
    const indicator = page.getByTestId("pdp-gallery-indicator");
    test.skip((await indicator.count()) === 0, "product has a single media item");
    await expect(indicator).toHaveText(/^1 \/ \d+$/);
    await expect(page.locator("[data-gallery-slide]").first()).toBeVisible();
  });

  test("related showcase is a horizontal peek carousel", async ({ page, request }) => {
    await openProduct(page, request);
    const strip = page.locator('[data-ui-section="RecentlyViewed"] ul').first();
    test.skip((await strip.count()) === 0, "no related products");
    const overflow = await strip.evaluate((el) => ({
      scroll: el.scrollWidth,
      client: el.clientWidth,
      snap: getComputedStyle(el).scrollSnapType,
    }));
    expect(overflow.scroll).toBeGreaterThan(overflow.client);
    expect(overflow.snap).toContain("x");
  });

  test("sticky buy bar never covers the footer", async ({ page, request }) => {
    await openProduct(page, request);
    test.skip((await page.locator("[data-product-sticky-bar]").count()) === 0, "cart disabled — no sticky bar");
    const bar = page.locator('[data-ui-section="ProductStickyBuyBar"]');
    // Keep scrolling until hydration registers the observer and the bar mounts.
    await expect
      .poll(async () => {
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        return bar.count();
      }, { timeout: 15_000 })
      .toBeGreaterThan(0);
    await expect(bar).toBeVisible();
    const lastLink = page.locator("footer a").last();
    await lastLink.scrollIntoViewIfNeeded();
    const [barBox, linkBox] = await Promise.all([bar.boundingBox(), lastLink.boundingBox()]);
    expect(barBox && linkBox).toBeTruthy();
    expect(linkBox!.y + linkBox!.height, "last footer link sits above the sticky bar").toBeLessThanOrEqual(
      barBox!.y + 1,
    );
  });
});
