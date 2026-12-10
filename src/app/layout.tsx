import { brandChromeColors } from "@/config/theme.config";
import { cn } from "@/lib/cn";
import type { Metadata, Viewport } from "next";
import { Inter, Roboto_Mono } from "next/font/google";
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

export const metadata: Metadata = {
  title: {
    default: "Site",
    template: "%s",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: brandChromeColors.lightBackground },
    { media: "(prefers-color-scheme: dark)", color: brandChromeColors.darkBackground },
  ],
};

/**
 * Static document shell — no `cookies()` / `headers()` / `draftMode()` / `getNonce()`.
 * Locale chrome lives in `[slug]/layout.tsx` so public routes can use ISR.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn(fontVariables, "h-full")}>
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
      <body className="relative flex min-h-dvh flex-col bg-background text-foreground">
        {/* External boot — keeps public CSP free of script hashes that would block Flight `'unsafe-inline'`. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts -- FOUC-critical theme cookie before paint */}
        <script src="/theme-boot.js" />
        {children}
      </body>
    </html>
  );
}
