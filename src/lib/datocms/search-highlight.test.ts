import { describe, expect, it } from "vitest";
import { splitHighlight } from "./search-highlight";

const join = (parts: { text: string }[]) => parts.map((p) => p.text).join("");

describe("splitHighlight", () => {
  it("marks case-insensitive matches and preserves the text", () => {
    const parts = splitHighlight("Snowboard Pro", "snow");
    expect(parts).toEqual([
      { text: "Snow", match: true },
      { text: "board Pro", match: false },
    ]);
    expect(join(parts)).toBe("Snowboard Pro");
  });

  it("highlights each token of a multi-word query", () => {
    const parts = splitHighlight("Pro snow board", "board pro");
    expect(parts.filter((p) => p.match).map((p) => p.text)).toEqual(["Pro", "board"]);
  });

  it("escapes regex symbols from SKUs", () => {
    const parts = splitHighlight("Kit (A+B) 5%", "(A+B)");
    expect(parts.some((p) => p.match && p.text === "(A+B)")).toBe(true);
    expect(join(parts)).toBe("Kit (A+B) 5%");
  });

  it("ignores single-character tokens and empty queries", () => {
    expect(splitHighlight("Snow", "s")).toEqual([{ text: "Snow", match: false }]);
    expect(splitHighlight("Snow", "")).toEqual([{ text: "Snow", match: false }]);
  });

  it("returns no parts for empty text", () => {
    expect(splitHighlight("", "snow")).toEqual([]);
  });
});
