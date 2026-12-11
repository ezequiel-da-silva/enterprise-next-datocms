import { brandChromeColors } from "@/config/theme.config";
import { cn } from "@/lib/cn";
import type { Metadata, Viewport } from "next";
import { Inter, Roboto_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: true,
  preload: true,
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-roboto-mono",
  display: "swap",
  adjustFontFallback: true,
  preload: false,
});

const fontVariables = `${inter.variable} ${robotoMono.variable}`;

/** Shared by dual root layouts (`(edge)` + `[slug]`). */
export const documentShellMetadata: Metadata = {
  title: {
    default: "Site",
    template: "%s",
  },
};

export const documentShellViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: brandChromeColors.lightBackground },
    { media: "(prefers-color-scheme: dark)", color: brandChromeColors.darkBackground },
  ],
};

type DocumentShellProps = {
  /** BCP47 — `en` | `pt-BR` | `es` via `schemaLanguage()`. */
  lang: string;
  children: ReactNode;
};

/**
 * Static document shell — no `cookies()` / `headers()` / `draftMode()` / `getNonce()`.
 * Theme boot stays in `[slug]/(site)` / `(session)` layouts (session needs CSP nonce).
 */
export function DocumentShell({ lang, children }: DocumentShellProps) {
  return (
    <html lang={lang} suppressHydrationWarning className={cn(fontVariables, "h-full")}>
      <head>
        {/* Cacheable theme tokens — separate from Tailwind so public CSP can omit style nonces. */}
        {/* eslint-disable-next-line @next/next/no-css-tags -- intentional static `/theme-vars.css` route (ISR-safe CSP) */}
        <link rel="stylesheet" href="/theme-vars.css" />
        <link rel="preconnect" href="https://www.datocms-assets.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.datocms-assets.com" />
        <link rel="preconnect" href="https://image.mux.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://image.mux.com" />
        <link rel="preconnect" href="https://cdn.shopify.com" />
      </head>
      <body className="relative flex min-h-dvh flex-col bg-background text-foreground">{children}</body>
    </html>
  );
}
