"use client";

import { AccountLink } from "@/components/patterns/account-link";
import { CartHeaderButton } from "@/components/patterns/cart-header-button";
import type { AppLocale } from "@/constants/i18n";
import { ACCOUNT_COPY } from "@/lib/i18n/account-copy";
import { CART_COPY } from "@/lib/i18n/cart-copy";
import { CART_COUNT_COOKIE, readCartCountCookie } from "@/lib/shopify/cart-cookie";
import { CUSTOMER_PRESENT_COOKIE } from "@/lib/shopify/customer-session-public";
import { useSyncExternalStore } from "react";

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=([^;]*)`),
  );
  return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("focus", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

type ChromeSessionControlsProps = {
  locale: AppLocale;
  cartEnabled: boolean;
  accountEnabled: boolean;
  /** `menu-row` for the mobile drawer; default icon row in the header. */
  variant?: "header" | "menu-row";
  className?: string;
};

/**
 * Cart badge + account signed-in dot from non-httpOnly cookies — keeps the locale layout
 * free of `cookies()` so public routes stay cacheable.
 */
export function ChromeSessionControls({
  locale,
  cartEnabled,
  accountEnabled,
  variant = "header",
  className,
}: ChromeSessionControlsProps) {
  const cartCount = useSyncExternalStore(
    subscribe,
    () => readCartCountCookie(readCookie(CART_COUNT_COOKIE)),
    () => 0,
  );
  const signedIn = useSyncExternalStore(
    subscribe,
    () => readCookie(CUSTOMER_PRESENT_COOKIE) === "1",
    () => false,
  );

  if (!cartEnabled && !accountEnabled) return null;

  if (variant === "menu-row") {
    if (!accountEnabled) return null;
    return (
      <AccountLink
        locale={locale}
        signedIn={signedIn}
        label={ACCOUNT_COPY[locale].linkLabel(signedIn)}
        variant="menu-row"
        className={className}
      />
    );
  }

  return (
    <>
      {accountEnabled ? (
        <AccountLink
          locale={locale}
          signedIn={signedIn}
          label={ACCOUNT_COPY[locale].linkLabel(signedIn)}
          className={className}
        />
      ) : null}
      {cartEnabled ? (
        <CartHeaderButton locale={locale} count={cartCount} label={CART_COPY[locale].linkLabel(cartCount)} />
      ) : null}
    </>
  );
}
