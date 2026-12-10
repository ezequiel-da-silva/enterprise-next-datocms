import { buildThemeCssVariables } from "@/config/theme.config";

export const dynamic = "force-static";
export const revalidate = false;

/** Theme CSS variables as a cacheable stylesheet (static CSP `style-src 'self'`, no nonce). */
export function GET() {
  return new Response(buildThemeCssVariables(), {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
