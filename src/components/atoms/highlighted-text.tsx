import { splitHighlight } from "@/lib/datocms/search-highlight";

type HighlightedTextProps = {
  text: string;
  query: string;
};

/** Wraps matches of `query` in `<mark>` (no background; weight carries the emphasis). */
export function HighlightedText({ text, query }: HighlightedTextProps) {
  const parts = splitHighlight(text, query);
  if (parts.length === 0) return null;
  return (
    <>
      {parts.map((part, index) =>
        part.match ? (
          <mark key={index} className="bg-transparent font-semibold text-foreground">
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
}
