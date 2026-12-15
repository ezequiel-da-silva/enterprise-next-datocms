import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { isRelativeUrl, resolveDatoCorsOrigin } from "@/app/api/cors-utils";

describe("resolveDatoCorsOrigin", () => {
  beforeEach(() => {
    vi.stubEnv("DATOCMS_ADMIN_FRAME_ANCESTOR", "https://my-project.admin.datocms.com");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("allows plugins CDN", () => {
    expect(resolveDatoCorsOrigin("https://plugins-cdn.datocms.com")).toBe(
      "https://plugins-cdn.datocms.com",
    );
  });

  it("allows configured admin frame ancestor", () => {
    expect(resolveDatoCorsOrigin("https://my-project.admin.datocms.com")).toBe(
      "https://my-project.admin.datocms.com",
    );
  });

  it("allows other *.admin.datocms.com hosts", () => {
    expect(resolveDatoCorsOrigin("https://other.admin.datocms.com")).toBe(
      "https://other.admin.datocms.com",
    );
  });

  it("rejects unknown origins and missing Origin", () => {
    expect(resolveDatoCorsOrigin(null)).toBeNull();
    expect(resolveDatoCorsOrigin("https://evil.example")).toBeNull();
  });
});

describe("isRelativeUrl", () => {
  it("allows same-document paths including query", () => {
    expect(isRelativeUrl("/pt")).toBe(true);
    expect(isRelativeUrl("/pt/loja?a=1")).toBe(true);
    expect(isRelativeUrl("/en/products/wax#reviews")).toBe(true);
  });

  it("rejects protocol-relative, schemes, and backslash vectors", () => {
    expect(isRelativeUrl("//evil.com")).toBe(false);
    expect(isRelativeUrl("/\\evil.com")).toBe(false);
    expect(isRelativeUrl("https://evil.com")).toBe(false);
    expect(isRelativeUrl("javascript:alert(1)")).toBe(false);
    expect(isRelativeUrl("evil.com")).toBe(false);
  });
});
