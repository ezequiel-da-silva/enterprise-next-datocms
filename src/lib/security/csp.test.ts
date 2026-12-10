import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildThemeBootScript } from "@/lib/theme-boot-script";
import {
  buildNonceCsp,
  buildStaticPublicCsp,
  needsNonceCsp,
  themeBootScriptSha256Base64,
} from "./csp";

describe("themeBootScriptSha256Base64", () => {
  it("matches Node sha256 of buildThemeBootScript", () => {
    const expected = createHash("sha256").update(buildThemeBootScript(), "utf8").digest("base64");
    expect(themeBootScriptSha256Base64()).toBe(expected);
  });
});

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
  it("has no nonce and includes theme boot hash + frame-ancestors", () => {
    const csp = buildStaticPublicCsp(false);
    expect(csp).not.toMatch(/nonce-/);
    expect(csp).toContain(`sha256-${themeBootScriptSha256Base64()}`);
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
