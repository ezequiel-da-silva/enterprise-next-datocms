import { describe, expect, it } from "vitest";
import { parseReviewMedia } from "./parse-review-media";

describe("parseReviewMedia", () => {
  it("returns an empty list for missing media", () => {
    expect(parseReviewMedia(null, "alt")).toEqual([]);
    expect(parseReviewMedia(undefined, "alt")).toEqual([]);
  });

  it("drops entries without a url and fills defaults", () => {
    const media = parseReviewMedia(
      [{ id: "a", url: "https://x/a.jpg", alt: null, width: null, height: 0 }, { id: "b", url: " " }, null],
      "Review photo",
    );
    expect(media).toEqual([
      { id: "a", url: "https://x/a.jpg", alt: "Review photo", width: 800, height: 800 },
    ]);
  });

  it("caps at four photos", () => {
    const raw = Array.from({ length: 6 }, (_, i) => ({ id: String(i), url: `https://x/${i}.jpg` }));
    expect(parseReviewMedia(raw, "alt")).toHaveLength(4);
  });
});
