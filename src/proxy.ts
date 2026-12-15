import { NextResponse, type NextRequest } from "next/server";
import {
  DEFAULT_APP_LOCALE,
  REQUEST_LOCALE_HEADER,
  REQUEST_PATHNAME_HEADER,
  REQUEST_SEARCH_HEADER,
  isAppLocale,
} from "@/constants/i18n";
import { NONCE_HEADER } from "@/constants/security";
import { THEME_COOKIE_NAME, isThemeMode, type ThemeMode } from "@/constants/theme";
import { getRedirects, pickRedirectRecords } from "@/infra/datocms/get-redirects";
import { shouldLookupCmsRedirects } from "@/lib/datocms/cms-redirect-lookup";
import { matchRedirect } from "@/lib/datocms/match-redirect";
import {
  DRAFT_BYPASS_COOKIE,
  buildNonceCsp,
  buildStaticPublicCsp,
  needsNonceCsp,
} from "@/lib/security/csp";
import { localeFromAcceptLanguage } from "@/lib/i18n/accept-language";
import { cmsShopPlpShouldNoIndex } from "@/lib/catalog/catalog-filters";

function createNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

function readThemeCookie(request: NextRequest): ThemeMode | null {
  const raw = request.cookies.get(THEME_COOKIE_NAME)?.value;
  return isThemeMode(raw) ? raw : null;
}

/**
 * Aplica os headers de segurança a qualquer resposta — inclusive redirects.
 * Um 308 sem CSP/HSTS deixa a resposta exposta e falha o smoke de headers,
 * por isso o redirect raiz `/ → /{locale}` também tem de os carregar.
 *
 * Não envia `X-Frame-Options`: conflita com `frame-ancestors` (preview DatoCMS).
 */
function applySecurityHeaders(response: NextResponse, isDev: boolean, csp: string): NextResponse {
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  if (!isDev) {
    response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
  return response;
}

export async function proxy(request: NextRequest) {
  const isDev = process.env.NODE_ENV === "development";
  const pathname = request.nextUrl.pathname;
  const hasDraftBypass = Boolean(request.cookies.get(DRAFT_BYPASS_COOKIE)?.value);
  const useNonceCsp = needsNonceCsp(pathname, hasDraftBypass);
  const nonce = useNonceCsp ? createNonce() : null;
  const csp = useNonceCsp && nonce ? buildNonceCsp(nonce, isDev) : buildStaticPublicCsp(isDev);

  if (pathname === "/" || pathname === "") {
    const url = request.nextUrl.clone();
    url.pathname = `/${localeFromAcceptLanguage(request.headers.get("accept-language"))}`;
    return applySecurityHeaders(NextResponse.redirect(url, 308), isDev, csp);
  }

  if (shouldLookupCmsRedirects(pathname)) {
    const records = pickRedirectRecords(await getRedirects());
    const matched = matchRedirect(pathname, records);
    if (matched) {
      const isExternal = /^https:\/\//i.test(matched.destination);
      const target = isExternal
        ? matched.destination
        : (() => {
            const url = request.nextUrl.clone();
            url.pathname = matched.destination;
            return url;
          })();
      return applySecurityHeaders(NextResponse.redirect(target, matched.status), isDev, csp);
    }
  }

  const requestHeaders = new Headers(request.headers);
  /*
   * Nonce CSP only on session/draft/API: putting CSP+nonce on the *request* makes Next
   * call getScriptNonceFromHeaders and opt the document into dynamic rendering (no ISR).
   * Public routes use a static CSP on the *response* only.
   */
  if (nonce) {
    requestHeaders.set(NONCE_HEADER, nonce);
    requestHeaders.set("Content-Security-Policy", csp);
  }

  const firstSegment = pathname.split("/").filter(Boolean)[0];
  const requestLocale = firstSegment && isAppLocale(firstSegment) ? firstSegment : DEFAULT_APP_LOCALE;
  requestHeaders.set(REQUEST_LOCALE_HEADER, requestLocale);
  requestHeaders.set(REQUEST_PATHNAME_HEADER, pathname);
  requestHeaders.set(REQUEST_SEARCH_HEADER, request.nextUrl.search);

  const response = applySecurityHeaders(
    NextResponse.next({ request: { headers: requestHeaders } }),
    isDev,
    csp,
  );

  const theme = readThemeCookie(request);
  if (theme) {
    response.headers.set("x-nd-theme", theme);
  }

  /*
   * Filterable CMS shop PLPs stay ISR (no await searchParams). Filtered URLs get
   * noindex via this header instead of Metadata API robots.
   */
  if (cmsShopPlpShouldNoIndex(pathname, request.nextUrl.searchParams)) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
