export type HighlightPart = { text: string; match: boolean };

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Splits `text` into parts, flagging case-insensitive occurrences of any whitespace-separated
 * token of `query` (tokens shorter than 2 chars are ignored). Pure and regex-escaped, so SKU
 * symbols such as `( + %` are safe. The concatenation of all parts always equals `text`.
 */
export function splitHighlight(text: string, query: string): HighlightPart[] {
  if (!text) return [];
  const tokens = [
    ...new Set(
      query
        .normalize("NFKC")
        .split(/\s+/)
        .filter((token) => token.length >= 2),
    ),
  ].sort((a, b) => b.length - a.length);

  if (tokens.length === 0) return [{ text, match: false }];

  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "giu");
  const parts: HighlightPart[] = [];
  let last = 0;
  for (const found of text.matchAll(pattern)) {
    const index = found.index ?? 0;
    if (index > last) parts.push({ text: text.slice(last, index), match: false });
    parts.push({ text: found[0], match: true });
    last = index + found[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), match: false });
  return parts.length > 0 ? parts : [{ text, match: false }];
}
