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

const BUY_NOW = 'main#main-content form[data-buy-now] button[type="submit"]';
const ADD_TO_CART = 'main#main-content form[data-add-to-cart] button[type="submit"]';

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
    // B2C default: volume ladder hidden unless SHOPIFY_VOLUME_DISCOUNTS_LIVE is on.
    test.skip((await volume.count()) === 0, "volume ladder off — B2C buy box (stepper-only)");

    const card = volume.getByRole("button").nth(1); // second tier (3+), unpressed at qty 2
    await card.click();
    await expect(card).toHaveAttribute("aria-pressed", "true");
    const qty = Number(await input.inputValue());
    expect(qty).toBeGreaterThan(1);

    // The hidden quantity fields posted by Buy now (primary) and Add to cart (secondary) match.
    for (const form of ['form[data-buy-now]', 'form[data-add-to-cart]']) {
      if ((await page.locator(`main#main-content ${form}`).count()) === 0) continue;
      await expect(page.locator(`main#main-content ${form} input[name="quantity"]`).first()).toHaveValue(String(qty));
    }
  });

  test("specs and size guide are open cards side by side", async ({ page, request }) => {
    await openProduct(page, request);
    const specs = page.locator("main#main-content #product-specs:visible").first();
    const guide = page.locator("main#main-content #product-size-guide:visible").first();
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

  test("title, price and Buy now fit in the first fold", async ({ page, request }) => {
    await openProduct(page, request);
    // Primary CTA = first submit in document order (Buy now; Add to cart when Buy now is unavailable).
    const cta = page.locator(`${BUY_NOW}, ${ADD_TO_CART}`).first();
    test.skip((await cta.count()) === 0, "cart disabled — no Buy now");
    await expect(page.locator("h1")).toBeInViewport();
    const box = await cta.boundingBox();
    expect(box, "Buy now is rendered").not.toBeNull();
    expect(box!.y + box!.height, "Buy now bottom is above the 844px fold").toBeLessThanOrEqual(844);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });

  test("size guide starts closed and opens from the pill", async ({ page, request }) => {
    await openProduct(page, request);
    // Scoped to visible nodes in <main>: a streamed/hidden copy must not trip strict mode.
    const guide = page.locator("main#main-content #product-size-guide:visible").first();
    const pill = page.locator('main#main-content a[href="#product-size-guide"]').first();
    test.skip((await guide.count()) === 0, "product has no size chart");
    test.skip((await pill.count()) === 0, "storefront disabled — no size guide pill in the buy box");
    await expect(guide).toHaveJSProperty("open", false);
    await pill.click();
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

test.describe("PDP sticky buy bar (desktop)", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("Buy now fits one row beside title and price, flush under the header", async ({ page, request }) => {
    await openProduct(page, request);
    test.skip((await page.locator("[data-product-sticky-bar]").count()) === 0, "cart disabled — no sticky bar");
    const bar = page.locator('[data-ui-section="ProductStickyBuyBar"]');
    await expect
      .poll(async () => {
        await page.evaluate(() => window.scrollBy(0, 600));
        return bar.count();
      }, { timeout: 15_000 })
      .toBeGreaterThan(0);
    await expect(bar).toBeVisible();

    const cta = bar.locator("button[type='submit'], a").last();
    const title = bar.locator("p").first();
    const header = page.locator("header").first();
    const [barBox, ctaBox, titleBox, headerBox] = await Promise.all([
      bar.boundingBox(),
      cta.boundingBox(),
      title.boundingBox(),
      header.boundingBox(),
    ]);
    expect(barBox && ctaBox && titleBox && headerBox).toBeTruthy();

    expect(ctaBox!.height, "button keeps its single-line height").toBeLessThanOrEqual(56);
    expect(barBox!.height, "bar stays a single row").toBeLessThanOrEqual(72);
    const centerY = (b: { y: number; height: number }) => b.y + b.height / 2;
    expect(Math.abs(centerY(ctaBox!) - centerY(titleBox!)), "title and button share a row").toBeLessThan(24);
    expect(ctaBox!.x + ctaBox!.width, "button is inside the viewport").toBeLessThanOrEqual(1280);
    expect(titleBox!.x + titleBox!.width, "title does not run under the button").toBeLessThanOrEqual(ctaBox!.x + 1);
    // Flush under the sticky header: no overlap, no gap larger than 2px.
    const headerBottom = headerBox!.y + headerBox!.height;
    expect(barBox!.y).toBeGreaterThanOrEqual(headerBottom - 1);
    expect(barBox!.y).toBeLessThanOrEqual(headerBottom + 2);

    if ((await bar.locator("form[data-buy-now]").count()) > 0) {
      await expect(cta).toHaveText(/buy now|comprar/i);
    }
  });
});

/** Opt-in (needs Storefront credentials): the secondary Add to cart still opens the cart drawer. */
test.describe("PDP Add to cart (secondary) opens the cart drawer", () => {
  test.skip(process.env.E2E_SHOP !== "1", "E2E_SHOP=1 not set");

  test("click opens the dialog with the cart", async ({ page, request }) => {
    await openProduct(page, request);
    const addToCart = page.locator(ADD_TO_CART).first();
    test.skip((await addToCart.count()) === 0 || !(await addToCart.isEnabled()), "no purchasable variant");
    await addToCart.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page).not.toHaveURL(/checkout/);
  });
});