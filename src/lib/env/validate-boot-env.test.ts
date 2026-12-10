import { describe, expect, it } from "vitest";
import { assertBootEnv, collectBootEnvIssues } from "./validate-boot-env";

describe("collectBootEnvIssues", () => {
  it("is a no-op outside production-like envs", () => {
    expect(collectBootEnvIssues({ NODE_ENV: "development" })).toEqual([]);
    expect(collectBootEnvIssues({ NODE_ENV: "production", VERCEL_ENV: "preview" })).toEqual([]);
  });

  it("requires CDA token and public site URL in production", () => {
    const issues = collectBootEnvIssues({
      NODE_ENV: "production",
      VERCEL_ENV: "production",
      DATOCMS_API_TOKEN: "",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
    });
    expect(issues.map((i) => i.name).sort()).toEqual([
      "DATOCMS_API_TOKEN",
      "NEXT_PUBLIC_SITE_URL",
    ]);
  });

  it("passes when production env is complete", () => {
    expect(
      collectBootEnvIssues({
        NODE_ENV: "production",
        VERCEL_ENV: "production",
        DATOCMS_API_TOKEN: "token",
        NEXT_PUBLIC_SITE_URL: "https://shop.example.com",
      }),
    ).toEqual([]);
  });
});

describe("assertBootEnv", () => {
  it("throws a single Error listing missing keys", () => {
    expect(() =>
      assertBootEnv({
        NODE_ENV: "production",
        DATOCMS_API_TOKEN: undefined,
        NEXT_PUBLIC_SITE_URL: undefined,
      }),
    ).toThrow(/DATOCMS_API_TOKEN/);
  });
});
