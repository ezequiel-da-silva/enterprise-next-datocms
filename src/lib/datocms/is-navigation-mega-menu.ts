/**
 * Type guard for header menu items — lives in `lib/` so UI does not depend on
 * `infra/datocms/types-navigation` for runtime helpers.
 */

export type MegaMenuTypenameItem = { __typename?: string | null };

export function isNavigationMegaMenu<T extends MegaMenuTypenameItem>(
  item: T,
): item is T & { __typename: "NavigationMegaMenuRecord" } {
  return item.__typename === "NavigationMegaMenuRecord";
}
