import { ThemeBootScript } from "@/components/atoms/theme-boot-script";

/**
 * Public CMS/catalog routes — static CSP allows `/theme-boot.js` via `'self'`.
 * Do not call `getNonce()` / `headers()` here (keeps ISR / Full Route Cache).
 */
export default function SiteSegmentLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <ThemeBootScript />
      {children}
    </>
  );
}
