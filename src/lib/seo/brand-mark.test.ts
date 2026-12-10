import { afterEach, describe, expect, it, vi } from "vitest";
import { brandMarkLetter } from "./brand-mark";

describe("brandMarkLetter", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses the first letter of SITE_WORDMARK when set", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_WORDMARK", "Alpine Co");
    vi.stubEnv("NEXT_PUBLIC_SITE_NAME", "Ignored");
    expect(brandMarkLetter()).toBe("A");
  });

  it("falls back to SITE_NAME then a safe default", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_WORDMARK", "");
    vi.stubEnv("NEXT_PUBLIC_SITE_NAME", "Loja");
    expect(brandMarkLetter()).toBe("L");
  });
});
