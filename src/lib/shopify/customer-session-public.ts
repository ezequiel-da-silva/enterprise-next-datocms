/**
 * Client-safe customer session constants / paths.
 * Do not import seal/PKCE/node:crypto helpers here - those live in customer-session.ts.
 */

export const CUSTOMER_COOKIE = "nd-customer";
/** Non-httpOnly presence flag for the header account badge (static layout hydration). */
export const CUSTOMER_PRESENT_COOKIE = "nd-customer-ui";
export const OAUTH_COOKIE = "nd-oauth";

export function accountPath(locale: string): string {
  return `/${locale}/account`;
}