import type { AppLocale } from "@/constants/i18n";
import { pluralTemplate } from "@/lib/i18n/merge-copy";

export type CartCopy = {
  title: string;
  addToCart: string;
  adding: string;
  added: string;
  viewCart: string;
  soldOut: string;
  errorGeneric: string;
  errorRateLimit: string;
  empty: string;
  continueShopping: string;
  quantity: string;
  /** Suffix after the unit price, e.g. "R$ 139,00 cada". */
  each: string;
  update: string;
  remove: string;
  subtotal: string;
  checkout: string;
  /** Shown on the drawer Checkout button while `prepareLocalizedCheckoutUrl` runs. */
  checkoutRedirecting: string;
  checkoutNote: string;
  checkoutUnavailable: string;
  /** Close the quick-cart drawer (dialog dismiss control). */
  closeDrawer: string;
  /** Template with `{amount}` for free-shipping progress under threshold. */
  freeShippingRemainingTemplate: string;
  freeShippingRemaining: (amountLabel: string) => string;
  /** Shown when cart subtotal meets `free_shipping_threshold`. */
  freeShippingUnlocked: string;
  /** Recently viewed products heading (empty cart / PDP). */
  recentlyViewedTitle: string;
  /** Drawer badge singular — `{count}` (e.g. "1 item"). */
  itemCountOne: string;
  /** Drawer badge plural — `{count}` (e.g. "2 itens"). */
  itemCountOther: string;
  /** Accessible name for the header cart link, e.g. "Carrinho, 2 itens". */
  linkLabel: (count: number) => string;
};

/** Singular/plural drawer item badge from `{count}` templates. */
export function resolveItemCountLabel(one: string, other: string, count: number): string {
  return pluralTemplate(one, other, count);
}

function freeShippingRemainingFrom(template: string, amountLabel: string): string {
  return template.replaceAll("{amount}", amountLabel);
}

export const CART_COPY: Record<AppLocale, CartCopy> = {
  en: {
    title: "Cart",
    addToCart: "Add to cart",
    adding: "Adding…",
    added: "Added to cart.",
    viewCart: "View cart",
    soldOut: "Sold out",
    errorGeneric: "Could not update the cart. Please try again.",
    errorRateLimit: "Too many attempts. Wait a minute and try again.",
    empty: "Your cart is empty.",
    continueShopping: "Continue shopping",
    quantity: "Quantity",
    each: "each",
    update: "Update",
    remove: "Remove",
    subtotal: "Subtotal",
    checkout: "Checkout",
    checkoutRedirecting: "Redirecting to checkout…",
    checkoutNote: "Shipping and taxes are calculated next. You’ll finish securely on Shopify checkout.",
    checkoutUnavailable: "Checkout is temporarily unavailable.",
    closeDrawer: "Close cart",
    freeShippingRemainingTemplate: "Add {amount} more for free shipping",
    freeShippingRemaining: (amount) => freeShippingRemainingFrom("Add {amount} more for free shipping", amount),
    freeShippingUnlocked: "You've unlocked free shipping",
    recentlyViewedTitle: "Recently viewed",
    itemCountOne: "{count} item",
    itemCountOther: "{count} items",
    linkLabel: (count) => `Cart, ${count} ${count === 1 ? "item" : "items"}`,
  },
  pt: {
    title: "Carrinho",
    addToCart: "Adicionar ao carrinho",
    adding: "Adicionando…",
    added: "Adicionado ao carrinho.",
    viewCart: "Ver carrinho",
    soldOut: "Esgotado",
    errorGeneric: "Não foi possível atualizar o carrinho. Tente novamente.",
    errorRateLimit: "Muitas tentativas. Aguarde um minuto e tente novamente.",
    empty: "Seu carrinho está vazio.",
    continueShopping: "Continuar comprando",
    quantity: "Quantidade",
    each: "cada",
    update: "Atualizar",
    remove: "Remover",
    subtotal: "Subtotal",
    checkout: "Finalizar compra",
    checkoutRedirecting: "Indo para o checkout…",
    checkoutNote: "Frete e impostos no próximo passo. Você finaliza com segurança no checkout da Shopify.",
    checkoutUnavailable: "O checkout está temporariamente indisponível.",
    closeDrawer: "Fechar carrinho",
    freeShippingRemainingTemplate: "Faltam {amount} para frete grátis",
    freeShippingRemaining: (amount) => freeShippingRemainingFrom("Faltam {amount} para frete grátis", amount),
    freeShippingUnlocked: "Frete grátis desbloqueado",
    recentlyViewedTitle: "Vistos recentemente",
    itemCountOne: "{count} item",
    itemCountOther: "{count} itens",
    linkLabel: (count) => `Carrinho, ${count} ${count === 1 ? "item" : "itens"}`,
  },
  es: {
    title: "Carrito",
    addToCart: "Añadir al carrito",
    adding: "Añadiendo…",
    added: "Añadido al carrito.",
    viewCart: "Ver carrito",
    soldOut: "Agotado",
    errorGeneric: "No se pudo actualizar el carrito. Inténtalo de nuevo.",
    errorRateLimit: "Demasiados intentos. Espera un minuto e inténtalo de nuevo.",
    empty: "Tu carrito está vacío.",
    continueShopping: "Seguir comprando",
    quantity: "Cantidad",
    each: "c/u",
    update: "Actualizar",
    remove: "Eliminar",
    subtotal: "Subtotal",
    checkout: "Finalizar compra",
    checkoutRedirecting: "Yendo al pago…",
    checkoutNote: "Envío e impuestos en el siguiente paso. Terminas con seguridad en el checkout de Shopify.",
    checkoutUnavailable: "El checkout no está disponible temporalmente.",
    closeDrawer: "Cerrar carrito",
    freeShippingRemainingTemplate: "Faltan {amount} para envío gratis",
    freeShippingRemaining: (amount) => freeShippingRemainingFrom("Faltan {amount} para envío gratis", amount),
    freeShippingUnlocked: "Envío gratis desbloqueado",
    recentlyViewedTitle: "Vistos recientemente",
    itemCountOne: "{count} artículo",
    itemCountOther: "{count} artículos",
    linkLabel: (count) => `Carrito, ${count} ${count === 1 ? "artículo" : "artículos"}`,
  },
};

export function cartCopy(locale: AppLocale): CartCopy {
  return CART_COPY[locale];
}

export function resolveFreeShippingRemaining(template: string, amountLabel: string): string {
  return freeShippingRemainingFrom(template, amountLabel);
}
