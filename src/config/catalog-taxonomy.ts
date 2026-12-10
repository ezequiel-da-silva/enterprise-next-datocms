/**
 * Single source of truth for closed product-facet vocabularies (PLP filters + PDP labels).
 *
 * Today the demo vertical is **snowboard** (`vertical: "snowboard"`). To rebrand to another
 * catalog shape: change the value lists here, update Dato `product_page` fields / publish
 * gates, refresh GraphQL + codegen, and localize labels in `pdp-copy` / `ui_string`.
 *
 * Do not scatter terrain/profile enums in filters or components — import from this module.
 */

export const CATALOG_VERTICAL = "snowboard" as const;

/** Closed terrain vocabulary shared with `product_page.terrain` / PDP labels. */
export const CATALOG_TERRAIN_VALUES = ["all_mountain", "freestyle", "freeride", "powder"] as const;
export type CatalogTerrain = (typeof CATALOG_TERRAIN_VALUES)[number];

/** Closed profile vocabulary shared with `product_page.profile` / PDP labels. */
export const CATALOG_PROFILE_VALUES = ["camber", "rocker", "hybrid", "flat"] as const;
export type CatalogProfile = (typeof CATALOG_PROFILE_VALUES)[number];

/** Closed rider-level vocabulary shared with `product_page.rider_level`. */
export const CATALOG_RIDER_LEVEL_VALUES = [
  "beginner",
  "intermediate",
  "advanced",
  "expert",
] as const;
export type CatalogRiderLevel = (typeof CATALOG_RIDER_LEVEL_VALUES)[number];

/** Marketing badge api keys on `product_page.badge`. */
export const CATALOG_BADGE_VALUES = ["new", "limited", "pro_model"] as const;
export type CatalogBadge = (typeof CATALOG_BADGE_VALUES)[number];
