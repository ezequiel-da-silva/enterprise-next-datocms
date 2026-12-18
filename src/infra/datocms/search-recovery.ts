import type { AppLocale } from "@/constants/i18n";
import { getProductPageCards } from "@/infra/datocms/get-product-pages";
import { getProductsIndexPage, productsIndexPath } from "@/infra/datocms/get-products-index-page";
import { catalogProductsToHits } from "@/infra/shopify/catalog-search";
import { getStorefrontBestSellers } from "@/infra/shopify/storefront";
import { enrichCatalogProducts } from "@/lib/datocms/resolve-products-section";
import type { SearchRecovery } from "@/lib/datocms/search-hit";

/**
 * Zero-result / idle recovery: 3 best sellers + link to the main catalog page.
 * Any failure degrades to the catalog link only (never throws).
 */
export async function buildSearchRecovery(locale: AppLocale): Promise<SearchRecovery> {
  const [productsSettled, productPagesSettled, pageSettled] = await Promise.allSettled([
    getStorefrontBestSellers(locale, 3),
    getProductPageCards(locale, false),
    getProductsIndexPage(locale, false),
  ]);
  const productPages = productPagesSettled.status === "fulfilled" ? productPagesSettled.value : [];
  const products =
    productsSettled.status === "fulfilled"
      ? catalogProductsToHits(enrichCatalogProducts(productsSettled.value, productPages), locale)
      : [];
  const page = pageSettled.status === "fulfilled" ? pageSettled.value : null;
  return { products, href: productsIndexPath(locale, page) };
}
