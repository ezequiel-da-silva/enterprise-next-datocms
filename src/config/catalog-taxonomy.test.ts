import { describe, expect, it } from "vitest";
import {
  CATALOG_BADGE_VALUES,
  CATALOG_PROFILE_VALUES,
  CATALOG_RIDER_LEVEL_VALUES,
  CATALOG_TERRAIN_VALUES,
  CATALOG_VERTICAL,
} from "./catalog-taxonomy";

describe("catalog-taxonomy", () => {
  it("documents the demo vertical and closed facet lists", () => {
    expect(CATALOG_VERTICAL).toBe("snowboard");
    expect(CATALOG_TERRAIN_VALUES).toContain("all_mountain");
    expect(CATALOG_PROFILE_VALUES).toContain("camber");
    expect(CATALOG_RIDER_LEVEL_VALUES).toContain("intermediate");
    expect(CATALOG_BADGE_VALUES).toContain("new");
  });
});
