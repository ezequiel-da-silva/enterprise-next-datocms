import { buildThemeBootScript } from "@/lib/theme-boot-script";

export const dynamic = "force-static";
export const revalidate = false;

/**
 * Theme cookie → class boot as a cacheable external script.
 * Kept off the document so public CSP can use `script-src 'self' 'unsafe-inline'`
 * (a theme `sha256-…` would disable `'unsafe-inline'` and block Next Flight hydration).
 */
export function GET() {
  return new Response(buildThemeBootScript(), {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
