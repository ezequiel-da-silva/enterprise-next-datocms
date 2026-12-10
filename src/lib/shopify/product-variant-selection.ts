/**
 * Pure variant option matching for the PDP picker — kept out of the client module
 * so selection logic can be unit-tested without React.
 */

export type ProductPickerOption = { name: string; value: string };

export type ProductPickerVariantLike = {
  options: ProductPickerOption[];
};

export function optionGroups(
  variants: readonly ProductPickerVariantLike[],
): { name: string; values: string[] }[] {
  const groups = new Map<string, string[]>();
  for (const variant of variants) {
    for (const option of variant.options) {
      const values = groups.get(option.name) ?? [];
      if (!values.includes(option.value)) values.push(option.value);
      groups.set(option.name, values);
    }
  }
  return [...groups].map(([name, values]) => ({ name, values }));
}

export function matchesAll(
  variant: ProductPickerVariantLike,
  selection: Record<string, string>,
): boolean {
  return variant.options.every((option) => selection[option.name] === option.value);
}

export function selectionOf(
  variant: ProductPickerVariantLike | undefined,
): Record<string, string> {
  return Object.fromEntries((variant?.options ?? []).map((option) => [option.name, option.value]));
}
