import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  checkRateLimit: vi.fn(),
  predictiveSearchProducts: vi.fn(),
  predictiveProductsToHits: vi.fn(),
  searchEditorialSite: vi.fn(),
  searchCollectionHits: vi.fn(),
  buildSearchRecovery: vi.fn(),
  logWarn: vi.fn(),
}));

vi.mock("@/infra/security/rate-limit", () => ({
  checkRateLimit: mocks.checkRateLimit,
}));
vi.mock("@/infra/shopify/predictive-search", () => ({
  predictiveSearchProducts: mocks.predictiveSearchProducts,
  predictiveProductsToHits: mocks.predictiveProductsToHits,
}));
vi.mock("@/infra/datocms/search", () => ({
  searchEditorialSite: mocks.searchEditorialSite,
  searchCollectionHits: mocks.searchCollectionHits,
}));
vi.mock("@/infra/datocms/search-recovery", () => ({
  buildSearchRecovery: mocks.buildSearchRecovery,
}));
vi.mock("@/infra/observability/log-error", () => ({
  logWarn: mocks.logWarn,
}));

import { GET } from "./route";

const EXPECTED_PUBLIC_CACHE = "public, s-maxage=30, stale-while-revalidate=60";

describe("GET /api/search Cache-Control", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.checkRateLimit.mockResolvedValue({ ok: true });
    mocks.predictiveSearchProducts.mockResolvedValue([]);
    mocks.predictiveProductsToHits.mockReturnValue([]);
    mocks.searchEditorialSite.mockResolvedValue({ hits: [] });
    mocks.searchCollectionHits.mockResolvedValue([]);
    mocks.buildSearchRecovery.mockResolvedValue({ products: [], href: "/pt/loja" });
  });

  it("sets public short edge cache on healthy search responses", async () => {
    const req = new NextRequest("http://localhost:3000/api/search?locale=pt&q=neve");
    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe(EXPECTED_PUBLIC_CACHE);
  });

  it("sets public short edge cache on idle and 1-char recovery responses", async () => {
    const idleRes = await GET(new NextRequest("http://localhost:3000/api/search?locale=pt&q="));
    expect(idleRes.status).toBe(200);
    expect(idleRes.headers.get("Cache-Control")).toBe(EXPECTED_PUBLIC_CACHE);

    const shortRes = await GET(new NextRequest("http://localhost:3000/api/search?locale=pt&q=p"));
    expect(shortRes.status).toBe(200);
    expect(shortRes.headers.get("Cache-Control")).toBe(EXPECTED_PUBLIC_CACHE);
  });

  it("uses private short cache on partial upstream failure", async () => {
    mocks.predictiveSearchProducts.mockRejectedValueOnce(new Error("timeout"));
    const res = await GET(new NextRequest("http://localhost:3000/api/search?locale=pt&q=neve"));
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("private, max-age=15");
  });

  it("uses no-store when all upstreams fail", async () => {
    mocks.predictiveSearchProducts.mockRejectedValueOnce(new Error("shopify down"));
    mocks.searchEditorialSite.mockResolvedValueOnce({ hits: [], error: "dato down" });
    const res = await GET(new NextRequest("http://localhost:3000/api/search?locale=pt&q=neve"));
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
});
