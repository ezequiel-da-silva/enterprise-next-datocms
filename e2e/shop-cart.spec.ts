import { test, expect, type Page } from "@playwright/test";

/**
 * Loja → produto → drawer against real Shopify data. Opt-in (`E2E_SHOP=1`) because it needs
 * Storefront credentials, production-shaped Dato content and `SHOPIFY_CART_ENABLED=1`:
 *
 *   npm run build:prod && npm run test:e2e:shop
 *
 * Asserts a resilient conversion path only (drawer opens with a line item). Stops before
 * checkout — the test purchase is manual (docs/SHOPIFY.md → Go-live).
 */
test.describe("shop cart", () => {
  test.skip(process.env.E2E_SHOP !== "1", "E2E_SHOP=1 not set");

  const MAX_PRODUCTS_TRIED = 5;

  /** Wait for the cart button (add or sold out) before deciding; the variant picker hydrates late. */
  async function addToCartButton(page: Page) {
    const cartButton = page.getByRole("button", { name: /^(Adicionar ao carrinho|Esgotado)$/ });
    try {
      await cartButton.first().waitFor({ timeout: 15_000 });
    } catch {
      return null;
    }
    const button = page.getByRole("button", { name: "Adicionar ao carrinho" }).first();
    return (await button.count()) > 0 && (await button.isEnabled()) ? button : null;
  }

  test("adds a product and opens the cart drawer with a line item", async ({ page }) => {
    await page.goto("/pt/loja");
    const productLinks = page.locator('main a[href^="/pt/products/"]');
    await expect(productLinks.first()).toBeVisible();
    const hrefs = [
      ...new Set(await productLinks.evaluateAll((els) => els.map((el) => el.getAttribute("href") ?? ""))),
    ].filter(Boolean);

    await productLinks.first().click();
    await expect(page).toHaveURL(/\/pt\/products\//);

    let button = await addToCartButton(page);
    for (const href of hrefs.slice(1, MAX_PRODUCTS_TRIED)) {
      if (button) break;
      await page.goto(href);
      button = await addToCartButton(page);
    }
    test.skip(!button, "sem produto disponível com variante Shopify nos primeiros produtos da loja");

    await button!.click();
    await expect(page.getByRole("status")).toContainText(/Adicionado ao carrinho/i);

    const drawer = page.getByRole("dialog").filter({ has: page.getByRole("heading", { name: /Carrinho/i }) });
    await expect(drawer).toBeVisible({ timeout: 15_000 });
    await expect(drawer.getByRole("heading", { name: /Carrinho/i })).toBeVisible();

    // Line item: title (link to PDP), money, remove control — no qty spinbutton (UI uses +/-).
    await expect(drawer.locator('a[href*="/products/"]').first()).toBeVisible();
    await expect(drawer.getByText(/R\$|BRL|\$|€/).first()).toBeVisible();
    const remove = drawer.getByRole("button", { name: /Remover|Remove|Eliminar/i });
    await expect(remove.first()).toBeVisible();

    // Layout wires `prepareCheckoutUrl` → primary CTA is a button; fallback is a link.
    const checkoutCta = drawer
      .getByRole("button", { name: /Finalizar compra|Check out|Finalizar/i })
      .or(drawer.getByRole("link", { name: /Finalizar compra|Check out|Finalizar/i }));
    await expect(checkoutCta.first()).toBeVisible();
    const checkoutLink = drawer.getByRole("link", { name: /Finalizar compra|Check out|Finalizar/i });
    if ((await checkoutLink.count()) > 0) {
      const checkoutUrl = new URL((await checkoutLink.getAttribute("href")) ?? "");
      const checkoutDomain = process.env.SHOPIFY_CHECKOUT_DOMAIN?.trim().toLowerCase();
      expect(checkoutUrl.protocol).toBe("https:");
      expect(
        checkoutUrl.hostname.endsWith(".myshopify.com") ||
          (checkoutDomain !== undefined && checkoutDomain !== "" && checkoutUrl.hostname === checkoutDomain),
      ).toBeTruthy();
    }

    await remove.first().click();
    await expect(drawer.getByText(/Seu carrinho está vazio/i)).toBeVisible({ timeout: 15_000 });
  });
});

