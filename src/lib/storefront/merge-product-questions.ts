export type MergeableQuestion = {
  id: string;
  question: string;
  answer: string;
  editingUrl?: string | null;
};

export type BelfortLikeObjection = { question: string; answer: string };

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Curated Dato Q&A first, then Shopify `custom.objecoes_belfort` entries whose question is not
 * already present (accent/punctuation-insensitive). Incomplete pairs are dropped. The same list
 * feeds the visible section and the FAQPage JSON-LD so both stay identical.
 */
export function mergeProductQuestions(
  curated: MergeableQuestion[],
  objections: BelfortLikeObjection[],
): MergeableQuestion[] {
  const merged: MergeableQuestion[] = [];
  const seen = new Set<string>();

  for (const item of curated) {
    if (!item.question.trim() || !item.answer.trim()) continue;
    const key = normalize(item.question);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }

  objections.forEach((item, index) => {
    if (!item.question.trim() || !item.answer.trim()) return;
    const key = normalize(item.question);
    if (seen.has(key)) return;
    seen.add(key);
    merged.push({ id: `objection-${index}`, question: item.question.trim(), answer: item.answer.trim() });
  });

  return merged;
}
