/**
 * Fail-fast checks for the minimum env surface required to serve real traffic.
 * Called from `instrumentation.register` (Node runtime) — does not run on Edge.
 *
 * Staging/dev may omit tokens (CI codegen, local without CMS); production and
 * Vercel production builds require CDA + a public site URL.
 */

export type BootEnvIssue = { name: string; message: string };

export type BootEnvSnapshot = {
  NODE_ENV?: string;
  VERCEL_ENV?: string;
  DATOCMS_API_TOKEN?: string;
  NEXT_PUBLIC_SITE_URL?: string;
};

function isProductionLike(env: BootEnvSnapshot): boolean {
  if (env.VERCEL_ENV === "production") return true;
  if (env.VERCEL_ENV === "preview" || env.VERCEL_ENV === "development") return false;
  return env.NODE_ENV === "production";
}

function isPublicHttpsSiteUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return false;
    const host = url.hostname;
    if (host === "localhost" || host === "127.0.0.1" || host === "::1") return false;
    return Boolean(host);
  } catch {
    return false;
  }
}

/** Pure check — returns issues instead of throwing (testable). */
export function collectBootEnvIssues(env: BootEnvSnapshot = process.env): BootEnvIssue[] {
  if (!isProductionLike(env)) return [];

  const issues: BootEnvIssue[] = [];
  if (!env.DATOCMS_API_TOKEN?.trim()) {
    issues.push({
      name: "DATOCMS_API_TOKEN",
      message: "Required in production for Content Delivery API reads.",
    });
  }
  const siteUrl = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!siteUrl || !isPublicHttpsSiteUrl(siteUrl)) {
    issues.push({
      name: "NEXT_PUBLIC_SITE_URL",
      message:
        "Required in production as a public https origin (not localhost). CI may bind on 127.0.0.1 while setting a public canonical URL.",
    });
  }
  return issues;
}

/**
 * Throws AggregateError-style message when production is misconfigured.
 * Safe to call repeatedly; no-op outside production-like envs.
 */
export function assertBootEnv(env: BootEnvSnapshot = process.env): void {
  const issues = collectBootEnvIssues(env);
  if (issues.length === 0) return;
  const detail = issues.map((issue) => `${issue.name}: ${issue.message}`).join("\n");
  throw new Error(`Boot env validation failed:\n${detail}`);
}
