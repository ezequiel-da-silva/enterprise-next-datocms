import { describe, expect, it } from "vitest";
import { mergeProductQuestions } from "./merge-product-questions";

describe("mergeProductQuestions", () => {
  it("keeps curated items first and appends unique objections", () => {
    const merged = mergeProductQuestions(
      [{ id: "a", question: "Serve para iniciantes?", answer: "Sim." }],
      [{ question: "Qual a garantia?", answer: "30 dias." }],
    );
    expect(merged.map((m) => m.question)).toEqual(["Serve para iniciantes?", "Qual a garantia?"]);
    expect(merged[1]?.id).toBe("objection-0");
  });

  it("dedupes ignoring case, accents and punctuation", () => {
    const merged = mergeProductQuestions(
      [{ id: "a", question: "Qual é a garantia?", answer: "1 ano." }],
      [{ question: "qual e a GARANTIA", answer: "30 dias." }],
    );
    expect(merged).toHaveLength(1);
    expect(merged[0]?.answer).toBe("1 ano.");
  });

  it("drops incomplete pairs", () => {
    expect(
      mergeProductQuestions(
        [{ id: "a", question: "  ", answer: "x" }],
        [{ question: "Q", answer: "" }],
      ),
    ).toEqual([]);
  });
});
