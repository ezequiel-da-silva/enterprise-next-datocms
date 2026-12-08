/**
 * Read-only CDA editorial audit for published `product_page` AEO/GEO readiness.
 *
 *   npm run dato:audit:aeo
 *   npm run dato:audit:aeo -- --strict
 *   npm run dato:audit:aeo -- --json
 *
 * Requires `DATOCMS_API_TOKEN` (see `.env.example`). Never writes to Dato.
 */
import { buildRequestHeaders } from "@datocms/cda-client";
import {
  AEO_AUDIT_LOCALES,
  auditProductAeo,
  summarizeAeoFindings,
  type AeoAuditLocale,
  type AeoFinding,
  type AeoProductAuditInput,
  type AeoProductLocaleSlice,
} from "../src/lib/datocms/aeo-product-audit";

const GRAPHQL_URL = process.env.DATOCMS_GRAPHQL_URL?.trim() || "https://graphql.datocms.com/";
const PAGE_SIZE = 100;

/** No fallbackLocales — empty locale fields stay empty so we catch editorial gaps. */
const AUDIT_PRODUCT_PAGES = /* GraphQL */ `
  query AuditProductPages($locale: SiteLocale!, $first: IntType!, $skip: IntType!) {
    meta: _allProductPagesMeta {
      count
    }
    allProductPages(locale: $locale, first: $first, skip: $skip, orderBy: title_ASC) {
      id
      shopifyHandle
      title
      description
      profile
      flex
      terrain
      riderLevel
      coreMaterial
      sizeChart
      baseImage {
        url
        alt
      }
      seo {
        title
        description
      }
      questions {
        question
        answer
      }
    }
  }
`;

type CdaProductPage = {
  id: string;
  shopifyHandle: string | null;
  title: string | null;
  description: string | null;
  profile: string | null;
  flex: number | null;
  terrain: string | null;
  riderLevel: string | null;
  coreMaterial: string | null;
  sizeChart: unknown;
  baseImage: { url: string; alt: string | null } | null;
  seo: { title: string | null; description: string | null } | null;
  questions: { question: string | null; answer: string | null }[];
};

type AuditPageResult = {
  meta: { count: number };
  allProductPages: CdaProductPage[];
};

type ProductReport = {
  handle: string;
  recordId: string;
  findings: AeoFinding[];
};

function hasFlag(argv: string[], name: string): boolean {
  return argv.includes(name);
}

function emptyLocaleSlice(): AeoProductLocaleSlice {
  return {
    title: null,
    description: null,
    coreMaterial: null,
    seoTitle: null,
    seoDescription: null,
    questions: [],
  };
}

function toLocaleSlice(page: CdaProductPage): AeoProductLocaleSlice {
  return {
    title: page.title,
    description: page.description,
    coreMaterial: page.coreMaterial,
    seoTitle: page.seo?.title ?? null,
    seoDescription: page.seo?.description ?? null,
    questions: (page.questions ?? []).map((q) => ({
      question: q.question,
      answer: q.answer,
    })),
  };
}

async function cdaFetch<T>(token: string, query: string, variables: Record<string, unknown>): Promise<T> {
  const headers = buildRequestHeaders({
    token,
    environment: process.env.DATOCMS_ENVIRONMENT?.trim() || undefined,
  });
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (!res.ok || json.errors?.length) {
    const msg = json.errors?.map((e) => e.message).join("; ") || `HTTP ${res.status}`;
    throw new Error(`CDA request failed: ${msg}`);
  }
  if (!json.data) throw new Error("CDA request failed: empty data");
  return json.data;
}

async function fetchAllForLocale(token: string, locale: AeoAuditLocale): Promise<CdaProductPage[]> {
  const first = await cdaFetch<AuditPageResult>(token, AUDIT_PRODUCT_PAGES, {
    locale,
    first: PAGE_SIZE,
    skip: 0,
  });
  const total = first.meta.count;
  const pages = [...first.allProductPages];
  for (let skip = PAGE_SIZE; skip < total; skip += PAGE_SIZE) {
    const batch = await cdaFetch<AuditPageResult>(token, AUDIT_PRODUCT_PAGES, {
      locale,
      first: PAGE_SIZE,
      skip,
    });
    pages.push(...batch.allProductPages);
  }
  return pages;
}

function mergeByHandle(
  byLocale: Record<AeoAuditLocale, CdaProductPage[]>,
): AeoProductAuditInput[] {
  const map = new Map<string, AeoProductAuditInput>();

  for (const locale of AEO_AUDIT_LOCALES) {
    for (const page of byLocale[locale]) {
      const handle = page.shopifyHandle?.trim() || page.id;
      let entry = map.get(handle);
      if (!entry) {
        entry = {
          handle,
          recordId: page.id,
          profile: page.profile,
          flex: page.flex,
          terrain: page.terrain,
          riderLevel: page.riderLevel,
          sizeChart: page.sizeChart,
          baseImage: page.baseImage,
          byLocale: {
            en: emptyLocaleSlice(),
            pt_BR: emptyLocaleSlice(),
            es: emptyLocaleSlice(),
          },
        };
        map.set(handle, entry);
      }
      // Specs / size / image are not localized — keep first non-empty snapshot.
      if (!entry.profile && page.profile) entry.profile = page.profile;
      if ((entry.flex === null || entry.flex === undefined) && page.flex != null) entry.flex = page.flex;
      if (!entry.terrain && page.terrain) entry.terrain = page.terrain;
      if (!entry.riderLevel && page.riderLevel) entry.riderLevel = page.riderLevel;
      if (entry.sizeChart == null && page.sizeChart != null) entry.sizeChart = page.sizeChart;
      if (!entry.baseImage?.url && page.baseImage?.url) entry.baseImage = page.baseImage;
      entry.byLocale[locale] = toLocaleSlice(page);
    }
  }

  return [...map.values()].sort((a, b) => a.handle.localeCompare(b.handle));
}

function printHuman(reports: ProductReport[], summary: { errors: number; warnings: number; products: number }) {
  for (const report of reports) {
    if (report.findings.length === 0) continue;
    console.log(`\n${report.handle} (${report.recordId})`);
    const errors = report.findings.filter((f) => f.severity === "error");
    const warnings = report.findings.filter((f) => f.severity === "warning");
    for (const f of errors) {
      const loc = f.locale ? ` [${f.locale}]` : "";
      console.log(`  ERROR  ${f.code}${loc}: ${f.message}`);
    }
    for (const f of warnings) {
      const loc = f.locale ? ` [${f.locale}]` : "";
      console.log(`  WARN   ${f.code}${loc}: ${f.message}`);
    }
  }
  const clean = reports.filter((r) => r.findings.length === 0).length;
  console.log(
    `\nSummary: products=${summary.products} clean=${clean} errors=${summary.errors} warnings=${summary.warnings}`,
  );
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const strict = hasFlag(argv, "--strict");
  const asJson = hasFlag(argv, "--json");

  const token = process.env.DATOCMS_API_TOKEN?.trim();
  if (!token) {
    console.error(
      "Missing DATOCMS_API_TOKEN. Copy `.env.example` → `.env` and set the CDA token, then re-run `npm run dato:audit:aeo`.",
    );
    process.exit(1);
  }

  const byLocale = {
    en: await fetchAllForLocale(token, "en"),
    pt_BR: await fetchAllForLocale(token, "pt_BR"),
    es: await fetchAllForLocale(token, "es"),
  } as Record<AeoAuditLocale, CdaProductPage[]>;

  const products = mergeByHandle(byLocale);
  const reports: ProductReport[] = products.map((input) => ({
    handle: input.handle,
    recordId: input.recordId,
    findings: auditProductAeo(input),
  }));

  let errors = 0;
  let warnings = 0;
  for (const report of reports) {
    const counts = summarizeAeoFindings(report.findings);
    errors += counts.errors;
    warnings += counts.warnings;
  }

  const summary = { products: reports.length, errors, warnings };

  if (asJson) {
    console.log(JSON.stringify({ products: reports, summary }, null, 2));
  } else {
    console.log(`AEO/GEO audit — ${reports.length} published product_page(s)`);
    printHuman(reports, summary);
  }

  if (strict && errors > 0) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
