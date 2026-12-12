import type { AppLocale } from "@/constants/i18n";

export type UnavailableFallbackKind =
  | "product"
  | "collection"
  | "page"
  | "category"
  | "author"
  | "article"
  | "wishlist"
  | "cart"
  | "account"
  | "order";

const TITLES: Record<AppLocale, Record<UnavailableFallbackKind, string>> = {
  en: {
    product: "Product",
    collection: "Collection",
    page: "Page",
    category: "Category",
    author: "Author",
    article: "Article",
    wishlist: "Wishlist",
    cart: "Cart",
    account: "Account",
    order: "Order",
  },
  pt: {
    product: "Produto",
    collection: "Coleção",
    page: "Página",
    category: "Categoria",
    author: "Autor",
    article: "Artigo",
    wishlist: "Lista de desejos",
    cart: "Carrinho",
    account: "Conta",
    order: "Pedido",
  },
  es: {
    product: "Producto",
    collection: "Colección",
    page: "Página",
    category: "Categoría",
    author: "Autor",
    article: "Artículo",
    wishlist: "Lista de deseos",
    cart: "Carrito",
    account: "Cuenta",
    order: "Pedido",
  },
};

/** Localized document title segment for missing CMS/commerce records (`Title · SiteName` via layout template). */
export function unavailableFallbackTitle(kind: UnavailableFallbackKind, locale: AppLocale): string {
  return TITLES[locale][kind];
}