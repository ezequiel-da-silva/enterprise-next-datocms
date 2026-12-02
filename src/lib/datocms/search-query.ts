/** Comprimento máximo do termo de busca (header, API e página de resultados). */
export const SEARCH_MAX_LEN = 120;

/**
 * Normaliza o termo: NFKC, remove caracteres de controle, colapsa espaços e limita a
 * `SEARCH_MAX_LEN`. Símbolos legítimos de SKU/especificação (`/ + % & ( )`) são preservados.
 */
export function normalizeSearchQuery(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, SEARCH_MAX_LEN)
    .trim();
}

/** Termo `q` da query string, normalizado (máx. `SEARCH_MAX_LEN` caracteres). */
export function readSearchQuery(raw?: string | string[] | null): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return normalizeSearchQuery(value);
}

export function searchResultsPath(canonicalPath: string, query?: string): string {
  const q = query?.trim();
  if (!q) return canonicalPath;
  return `${canonicalPath}?q=${encodeURIComponent(q)}`;
}

/** Strip query/hash and trailing slash for path equality (locale search routes). */
function normalizeSearchPath(path: string): string {
  const bare = path.split(/[?#]/)[0] ?? path;
  if (bare.length > 1 && bare.endsWith("/")) return bare.slice(0, -1);
  return bare || "/";
}

/** True when the current pathname is the configured search results page. */
export function isSearchResultsPath(pathname: string, searchPath: string): boolean {
  return normalizeSearchPath(pathname) === normalizeSearchPath(searchPath);
}
