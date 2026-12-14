import { describe, expect, it } from "vitest";
import { buildUnavailableMetadata } from "@/lib/seo/build-unavailable-metadata";

describe("buildUnavailableMetadata", () => {
  it("sets noindex/nofollow and does not invent a home canonical", () => {
    const meta = buildUnavailableMetadata("Product unavailable");
    expect(meta.title).toBe("Product unavailable");
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.alternates).toEqual({});
    expect(
      meta.alternates && "canonical" in meta.alternates
        ? meta.alternates.canonical
        : undefined,
    ).toBeUndefined();
  });
});
