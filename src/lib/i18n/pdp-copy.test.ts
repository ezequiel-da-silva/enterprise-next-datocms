import { describe, expect, it } from "vitest";
import { resolvePdpReviewsAggregate } from "./pdp-copy";

describe("resolvePdpReviewsAggregate", () => {
  it("interpolates average and count", () => {
    expect(resolvePdpReviewsAggregate("{average} out of 5 · {count} reviews", "4.5", 12)).toBe(
      "4.5 out of 5 · 12 reviews",
    );
  });

  it("singularizes the noun for a single review in en/pt/es", () => {
    expect(resolvePdpReviewsAggregate("{average} out of 5 · {count} reviews", "5.0", 1)).toBe(
      "5.0 out of 5 · 1 review",
    );
    expect(resolvePdpReviewsAggregate("{average} de 5 · {count} avaliações", "5,0", 1)).toBe(
      "5,0 de 5 · 1 avaliação",
    );
    expect(resolvePdpReviewsAggregate("{average} de 5 · {count} reseñas", "5,0", 1)).toBe(
      "5,0 de 5 · 1 reseña",
    );
  });
});
