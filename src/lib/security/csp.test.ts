import { describe, expect, it } from "vitest";
import { buildNonceCsp, buildStaticPublicCsp, needsNonceCsp } from "./csp";

describe("needsNonceCsp", () => {
  it("is true for draft bypass", () => {
    expect(needsNonceCsp("/en", true)).toBe(true);
  });

  it("is true for api and session paths", () => {
    expect(needsNonceCsp("/api/draft", false)).toBe(true);
    expect(needsNonceCsp("/pt/cart", false)).toBe(true);
    expect(needsNonceCsp("/en/account", false)).toBe(true);
    expect(needsNonceCsp("/es/wishlist", false)).toBe(true);
    expect(needsNonceCsp("/en/order/confirmation", false)).toBe(true);
  });

  it("is false for public catalog and CMS paths", () => {
    expect(needsNonceCsp("/en", false)).toBe(false);
    expect(needsNonceCsp("/pt/products/foo", false)).toBe(false);
    expect(needsNonceCsp("/en/collections/all", false)).toBe(false);
    expect(needsNonceCsp("/pt/blog/hello", false)).toBe(false);
  });
});

describe("buildStaticPublicCsp", () => {
  it("allows Flight hydration without script hashes or nonces", () => {
    const csp = buildStaticPublicCsp(false);
    expect(csp).not.toMatch(/nonce-/);
    expect(csp).not.toMatch(/sha256-/);
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).toContain("frame-ancestors");
    expect(csp).toContain("style-src 'self'");
  });
});

describe("buildNonceCsp", () => {
  it("embeds the nonce in script-src and style-src", () => {
    const csp = buildNonceCsp("abc123", false);
    expect(csp).toContain("'nonce-abc123'");
    expect(csp).toContain("'strict-dynamic'");
  });
});
