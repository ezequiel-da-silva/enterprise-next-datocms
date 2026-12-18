import { normalizeSearchQueryForMatch, stripSearchDiacritics } from "@/lib/datocms/search-query";

export type HighlightPart = { text: string; match: boolean };

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const COMBINING_DIACRITIC = /[\u0300-\u036f]/;

/**
 * Folds `text` removing diacritics while recording the UTF-16 start index in `text`
 * for every folded code unit so matched ranges slice the original spelling verbatim.
 */
function foldWithIndexMap(text: string): { folded: string; indexMap: number[] } {
  let folded = "";
  const indexMap: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]!;
    const stripped = stripSearchDiacritics(ch);
    for (let j = 0; j < stripped.length; j += 1) {
      folded += stripped[j]!;
      indexMap.push(i);
    }
  }
  indexMap.push(text.length);
  return { folded, indexMap };
}

/**
 * Splits `text` into parts, flagging case- and diacritic-insensitive occurrences of any
 * whitespace-separated token of `query` (tokens shorter than 2 chars are ignored). Pure and
 * regex-escaped, so SKU symbols such as `( + %` are safe. Original spelling is preserved so
 * the concatenation of all parts always equals `text`.
 */
export function splitHighlight(text: string, query: string): HighlightPart[] {
  if (!text) return [];
  const tokens = [
    ...new Set(
      normalizeSearchQueryForMatch(query)
        .split(/\s+/)
        .filter((token) => token.length >= 2),
    ),
  ].sort((a, b) => b.length - a.length);

  if (tokens.length === 0) return [{ text, match: false }];

  const { folded, indexMap } = foldWithIndexMap(text);
  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "giu");
  const parts: HighlightPart[] = [];
  let lastOrig = 0;

  for (const found of folded.matchAll(pattern)) {
    const foldedStart = found.index ?? 0;
    const foldedEnd = foldedStart + found[0].length;
    const origStart = indexMap[foldedStart] ?? text.length;
    let origEnd = indexMap[foldedEnd] ?? text.length;
    // Keep any combining diacritic attached to the last matched base character.
    while (origEnd < text.length && COMBINING_DIACRITIC.test(text[origEnd]!)) {
      origEnd += 1;
    }
    if (origStart > lastOrig) {
      parts.push({ text: text.slice(lastOrig, origStart), match: false });
    }
    if (origEnd > origStart) {
      parts.push({ text: text.slice(origStart, origEnd), match: true });
    }
    lastOrig = origEnd;
  }

  if (lastOrig < text.length) parts.push({ text: text.slice(lastOrig), match: false });
  return parts.length > 0 ? parts : [{ text, match: false }];
}
