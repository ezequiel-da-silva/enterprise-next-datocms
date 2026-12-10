"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useCartDrawer } from "@/components/patterns/cart-drawer-context";

const CartDrawer = dynamic(
  () => import("@/components/patterns/cart-drawer").then((mod) => mod.CartDrawer),
  { ssr: false, loading: () => null },
);

/**
 * Defers the cart-drawer chunk until the drawer is opened the first time.
 * Provider / header button stay eager; first open may pay one async chunk fetch.
 */
export function CartDrawerLazy() {
  const { open } = useCartDrawer();
  const [shouldLoad, setShouldLoad] = useState(false);
  // Latch during render (React “adjusting state when a prop changes”) — not an effect.
  if (open && !shouldLoad) {
    setShouldLoad(true);
  }

  if (!shouldLoad) return null;
  return <CartDrawer />;
}
