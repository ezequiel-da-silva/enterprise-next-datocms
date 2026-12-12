"use client";

import type { AppLocale } from "@/constants/i18n";
import type { CartSnapshot } from "@/core/entities/cart";
import type { CartDrawerLineActions } from "@/components/patterns/cart-drawer-line-actions";
import { cartBeginCheckoutPayload } from "@/lib/analytics/cart-begin-checkout";
import { trackViewCart } from "@/lib/analytics/ecommerce";
import type { CartDrawerCopy } from "@/lib/i18n/cart-drawer-copy";
import { cartPath } from "@/lib/shopify/cart-cookie";
import type { EmptyStateCollection } from "@/lib/storefront/empty-state-collection";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

type CartDrawerContextValue = {
  open: boolean;
  cart: CartSnapshot | null;
  locale: AppLocale;
  copy: CartDrawerCopy;
  /** Formatted `market_policy` summary from the server; falls back to `copy.checkoutNote`. */
  trustNote: string | null;
  freeShippingThreshold: number | null;
  marketCurrencyCode: string | null;
  shippingRate: string | null;
  cartHref: string;
  shopPath: string;
  suggestedCollections: EmptyStateCollection[];
  freeGiftEnabled: boolean;
  prepareCheckoutUrl?: (locale: AppLocale) => Promise<string | null>;
  lineActions: CartDrawerLineActions;
  returnFocusRef: RefObject<HTMLElement | null>;
  openWithCart: (cart: CartSnapshot, returnFocus?: HTMLElement | null) => void;
  openFromServer: (returnFocus?: HTMLElement | null) => Promise<void>;
  close: () => void;
  syncCart: () => Promise<void>;
  applyCartSnapshot: (snapshot: CartSnapshot) => void;
};

const CartDrawerContext = createContext<CartDrawerContextValue | null>(null);

export function useCartDrawer(): CartDrawerContextValue {
  const ctx = useContext(CartDrawerContext);
  if (!ctx) throw new Error("useCartDrawer must be used within CartDrawerProvider");
  return ctx;
}

export function useOptionalCartDrawer(): CartDrawerContextValue | null {
  return useContext(CartDrawerContext);
}

type LoadCartSnapshot = (locale: AppLocale) => Promise<CartSnapshot | null>;

type CartDrawerProviderProps = {
  locale: AppLocale;
  copy: CartDrawerCopy;
  trustNote?: string | null;
  freeShippingThreshold?: number | null;
  marketCurrencyCode?: string | null;
  shippingRate?: string | null;
  shopPath: string;
  suggestedCollections?: EmptyStateCollection[];
  freeGiftEnabled?: boolean;
  prepareCheckoutUrl?: (locale: AppLocale) => Promise<string | null>;
  loadCartSnapshot: LoadCartSnapshot;
  lineActions: CartDrawerLineActions;
  children: ReactNode;
};

export function CartDrawerProvider({
  locale,
  copy,
  trustNote = null,
  freeShippingThreshold = null,
  marketCurrencyCode = null,
  shippingRate = null,
  shopPath,
  suggestedCollections = [],
  freeGiftEnabled = false,
  prepareCheckoutUrl,
  loadCartSnapshot,
  lineActions,
  children,
}: CartDrawerProviderProps) {
  const [open, setOpen] = useState(false);
  const [cart, setCart] = useState<CartSnapshot | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const lastViewCartKeyRef = useRef<string | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => returnFocusRef.current?.focus());
  }, []);

  const openWithCart = useCallback((next: CartSnapshot, returnFocus?: HTMLElement | null) => {
    returnFocusRef.current = returnFocus ?? null;
    setCart(next);
    setOpen(true);
  }, []);

  const openFromServer = useCallback(
    async (returnFocus?: HTMLElement | null) => {
      returnFocusRef.current = returnFocus ?? null;
      // Open immediately so the dialog is a11y-testable and feels instant; then hydrate lines.
      setOpen(true);
      const snapshot = await loadCartSnapshot(locale);
      setCart(snapshot);
    },
    [locale, loadCartSnapshot],
  );

  useEffect(() => {
    if (!open || !cart || cart.lines.length === 0) {
      if (!open) lastViewCartKeyRef.current = null;
      return;
    }
    const key = `${cart.id}:${cart.totalQuantity}`;
    if (lastViewCartKeyRef.current === key) return;
    const payload = cartBeginCheckoutPayload(cart);
    if (!payload) return;
    lastViewCartKeyRef.current = key;
    trackViewCart(payload);
  }, [open, cart]);

  const syncCart = useCallback(async () => {
    setCart(await loadCartSnapshot(locale));
  }, [locale, loadCartSnapshot]);

  const applyCartSnapshot = useCallback((snapshot: CartSnapshot) => {
    setCart(snapshot);
  }, []);

  const value = useMemo(
    () => ({
      open,
      cart,
      locale,
      copy,
      trustNote,
      freeShippingThreshold,
      marketCurrencyCode,
      shippingRate,
      cartHref: cartPath(locale),
      shopPath,
      suggestedCollections,
      freeGiftEnabled,
      prepareCheckoutUrl,
      lineActions,
      returnFocusRef,
      openWithCart,
      openFromServer,
      close,
      syncCart,
      applyCartSnapshot,
    }),
    [
      open,
      cart,
      locale,
      copy,
      trustNote,
      freeShippingThreshold,
      marketCurrencyCode,
      shippingRate,
      shopPath,
      suggestedCollections,
      freeGiftEnabled,
      prepareCheckoutUrl,
      lineActions,
      openWithCart,
      openFromServer,
      close,
      syncCart,
      applyCartSnapshot,
    ],
  );

  return <CartDrawerContext.Provider value={value}>{children}</CartDrawerContext.Provider>;
}
