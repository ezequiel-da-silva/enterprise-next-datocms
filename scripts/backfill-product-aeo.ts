/**
 * Idempotent CMA backfill for AEO/GEO gaps on published `product_page` records.
 * Fills only fields that fail `auditProductAeo` (descriptions, SEO, FAQ, alt; board specs/size_chart).
 *
 *   npx datocms cma:script scripts/backfill-product-aeo.ts --profile=staging
 *   BACKFILL_APPLY=1 npx datocms cma:script scripts/backfill-product-aeo.ts --profile=staging --environment=main
 *
 * Local `.env` CDA (`DATOCMS_API_TOKEN`) targets Staging (236271) — use `--profile=staging`
 * so CMA writes match `dato:audit:aeo`. Production catalog: `--profile=default`.
 *
 * Default is dry-run (no writes). Set BACKFILL_APPLY=1 to update + publishIfDraftModel
 * (Dato CLI does not forward unknown argv flags to the script).
 */
import { ApiError } from "@datocms/cma-client-node";
import type { Client } from "datocms/lib/cma-client-node";
import {
  AEO_AUDIT_LOCALES,
  type AeoAuditLocale,
  type AeoProductAuditInput,
  type AeoProductLocaleSlice,
} from "../src/lib/datocms/aeo-product-audit";
import {
  aeoBackfillPlanIsEmpty,
  proposeAeoBackfill,
  type AeoBackfillPlan,
} from "../src/lib/datocms/aeo-product-backfill";
import { asLocalized, field, publishIfDraftModel, textIn, type Raw } from "./lib/dato-script-helpers";

const PRODUCT_MODEL = "product_page";
const QUESTION_MODEL = "product_question";

/** Audit locale → CMA locale key. */
const CMA_LOCALE: Record<AeoAuditLocale, string> = {
  en: "en",
  pt_BR: "pt-BR",
  es: "es",
};

function hasFlag(argv: string[], name: string): boolean {
  return argv.includes(name);
}

function readHandle(item: object): string {
  const raw = field(item, "shopify_handle");
  if (typeof raw === "string") return raw.trim();
  for (const value of Object.values(asLocalized<string>(raw))) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function itemId(item: object): string {
  const id = field(item, "id");
  return typeof id === "string" ? id : "";
}

function questionIds(item: object): string[] {
  const raw = field(item, "questions");
  return Array.isArray(raw) ? raw.filter((id): id is string => typeof id === "string") : [];
}

function readPlain(item: object, key: string): string | null {
  const raw = field(item, key);
  return typeof raw === "string" && raw.trim() ? raw.trim() : null;
}

function readFlex(item: object): number | null {
  const raw = field(item, "flex");
  const parsed = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : Number.NaN;
  return Number.isInteger(parsed) ? parsed : null;
}

function readBaseImage(item: object): { uploadId: string | null; url: string | null; alt: string | null } {
  const raw = field(item, "base_image");
  if (!raw || typeof raw !== "object") return { uploadId: null, url: null, alt: null };
  const uploadId = field(raw, "upload_id") ?? field(raw, "id");
  const url = field(raw, "url");
  const alt = field(raw, "alt");
  return {
    uploadId: typeof uploadId === "string" ? uploadId : null,
    url: typeof url === "string" ? url : null,
    alt: typeof alt === "string" ? alt : null,
  };
}

async function loadQuestions(
  client: Client,
  ids: string[],
  locale: AeoAuditLocale,
): Promise<AeoProductLocaleSlice["questions"]> {
  const cmaLocale = CMA_LOCALE[locale];
  const out: AeoProductLocaleSlice["questions"] = [];
  for (const id of ids) {
    try {
      const q = await client.items.find(id, { version: "published" });
      out.push({
        question: textIn(field(q, "question"), cmaLocale),
        answer: textIn(field(q, "answer"), cmaLocale),
      });
    } catch (error) {
      if (error instanceof ApiError && (error.response.status === 404 || error.response.status === 422)) {
        continue;
      }
      throw error;
    }
  }
  return out;
}

async function toAuditInput(client: Client, item: object): Promise<AeoProductAuditInput> {
  const handle = readHandle(item) || itemId(item);
  const ids = questionIds(item);
  const base = readBaseImage(item);
  const byLocale = {} as AeoProductAuditInput["byLocale"];

  for (const locale of AEO_AUDIT_LOCALES) {
    const cma = CMA_LOCALE[locale];
    byLocale[locale] = {
      title: textIn(field(item, "title"), cma),
      description: textIn(field(item, "description"), cma),
      coreMaterial: textIn(field(item, "core_material"), cma),
      seoTitle: (() => {
        const seo = asLocalized<Raw>(field(item, "seo"))[cma];
        if (seo && typeof seo === "object" && !Array.isArray(seo)) {
          const t = field(seo, "title");
          return typeof t === "string" ? t : null;
        }
        return null;
      })(),
      seoDescription: (() => {
        const seo = asLocalized<Raw>(field(item, "seo"))[cma];
        if (seo && typeof seo === "object" && !Array.isArray(seo)) {
          const t = field(seo, "description");
          return typeof t === "string" ? t : null;
        }
        return null;
      })(),
      questions: await loadQuestions(client, ids, locale),
    };
  }

  return {
    handle,
    recordId: itemId(item),
    profile: readPlain(item, "profile"),
    flex: readFlex(item),
    terrain: readPlain(item, "terrain"),
    riderLevel: readPlain(item, "rider_level"),
    sizeChart: field(item, "size_chart"),
    baseImage: base.url || base.alt ? { url: base.url, alt: base.alt } : null,
    byLocale,
  };
}

function mergeLocalizedStrings(
  current: Record<string, Raw>,
  locales: string[],
  patch: Partial<Record<AeoAuditLocale, string>>,
): Record<string, string> {
  const next: Record<string, string> = {};
  for (const locale of locales) {
    const existing = current[locale];
    next[locale] = typeof existing === "string" ? existing : "";
  }
  for (const [auditLocale, value] of Object.entries(patch) as [AeoAuditLocale, string][]) {
    if (!value) continue;
    next[CMA_LOCALE[auditLocale]] = value;
  }
  return next;
}

function mergeSeo(
  current: Record<string, Raw>,
  locales: string[],
  patch: NonNullable<AeoBackfillPlan["seo"]>,
): Record<string, Record<string, Raw>> {
  const next: Record<string, Record<string, Raw>> = {};
  for (const locale of locales) {
    const prev = current[locale];
    const base =
      prev && typeof prev === "object" && !Array.isArray(prev) ? { ...(prev as Record<string, Raw>) } : {};
    next[locale] = base;
  }
  for (const [auditLocale, seo] of Object.entries(patch) as [
    AeoAuditLocale,
    { title: string; description: string },
  ][]) {
    const cma = CMA_LOCALE[auditLocale];
    const prev = next[cma] ?? {};
    next[cma] = {
      ...prev,
      title: seo.title,
      description: seo.description,
      image: prev.image ?? null,
      twitter_card: prev.twitter_card ?? null,
      no_index: prev.no_index ?? false,
    };
  }
  return next;
}

async function findQuestionModelId(client: Client): Promise<string | null> {
  try {
    const model = await client.itemTypes.find(QUESTION_MODEL);
    return model.id;
  } catch (error) {
    if (error instanceof ApiError && (error.response.status === 404 || error.response.status === 422)) {
      return null;
    }
    throw error;
  }
}

async function applyPlan(
  client: Client,
  item: object,
  plan: AeoBackfillPlan,
  locales: string[],
  questionModelId: string | null,
): Promise<void> {
  const id = itemId(item);
  const payload: Record<string, Raw> = {};

  if (plan.description) {
    payload.description = mergeLocalizedStrings(asLocalized<Raw>(field(item, "description")), locales, plan.description);
  }
  if (plan.coreMaterial) {
    payload.core_material = mergeLocalizedStrings(
      asLocalized<Raw>(field(item, "core_material")),
      locales,
      plan.coreMaterial,
    );
  }
  if (plan.seo) {
    payload.seo = mergeSeo(asLocalized<Raw>(field(item, "seo")), locales, plan.seo);
  }
  if (plan.specs) {
    payload.profile = plan.specs.profile;
    payload.flex = plan.specs.flex;
    payload.terrain = plan.specs.terrain;
    payload.rider_level = plan.specs.riderLevel;
  }
  if (plan.sizeChart) {
    payload.size_chart = JSON.stringify(plan.sizeChart);
  }
  if (plan.baseImageAlt) {
    const base = readBaseImage(item);
    if (base.uploadId) {
      payload.base_image = {
        upload_id: base.uploadId,
        alt: plan.baseImageAlt,
        title: null,
        custom_data: {},
        focal_point: null,
      };
    }
  }

  if (Object.keys(payload).length > 0) {
    await client.items.update(id, payload);
    await publishIfDraftModel(client, await client.items.find(id), plan.handle);
  }

  if (plan.faq && questionModelId) {
    const existing = questionIds(item);
    const faqPayload = {
      question: {
        en: plan.faq.question.en,
        "pt-BR": plan.faq.question.pt_BR,
        es: plan.faq.question.es,
      },
      answer: {
        en: plan.faq.answer.en,
        "pt-BR": plan.faq.answer.pt_BR,
        es: plan.faq.answer.es,
      },
    };
    const created = await client.items.create({
      item_type: { type: "item_type", id: questionModelId },
      ...faqPayload,
    });
    await publishIfDraftModel(client, await client.items.find(created.id), `question:${plan.handle}`);
    await client.items.update(id, {
      questions: [created.id, ...existing.filter((qid) => qid !== created.id)],
    });
    await publishIfDraftModel(client, await client.items.find(id), `product link:${plan.handle}`);
  }
}

export default async function backfillProductAeo(client: Client): Promise<void> {
  const argv = process.argv.slice(2);
  const apply =
    process.env.BACKFILL_APPLY === "1" ||
    process.env.BACKFILL_APPLY === "true" ||
    hasFlag(argv, "--apply");
  const dryRun = !apply;

  const site = await client.site.find();
  console.log(`Site ${site.id} (${site.name}) — locales: ${site.locales.join(", ")}`);
  console.log(`Mode: ${dryRun ? "DRY-RUN (BACKFILL_APPLY=1 to write)" : "APPLY + publish"}`);

  const questionModelId = await findQuestionModelId(client);
  if (!questionModelId) {
    console.warn("  product_question model missing — FAQ fills will be skipped (run setup-product-qa.ts).");
  }

  let scanned = 0;
  let wouldUpdate = 0;
  let updated = 0;
  let skipped = 0;
  let sampleLogged = false;

  for await (const item of client.items.listPagedIterator({
    filter: { type: PRODUCT_MODEL },
    version: "published",
  })) {
    scanned += 1;
    const input = await toAuditInput(client, item);
    const plan = proposeAeoBackfill(input);
    if (aeoBackfillPlanIsEmpty(plan)) {
      skipped += 1;
      continue;
    }

    wouldUpdate += 1;
    console.log(`\n${plan.handle} [${plan.kind}] → ${plan.changes.join(", ")}`);

    if (!sampleLogged) {
      console.log(
        "  sample payload:",
        JSON.stringify(
          {
            description: plan.description,
            seo: plan.seo,
            specs: plan.specs,
            sizeChart: plan.sizeChart?.slice(0, 1),
            faqQuestionEn: plan.faq?.question.en,
            baseImageAlt: plan.baseImageAlt,
          },
          null,
          2,
        ),
      );
      sampleLogged = true;
    }

    if (dryRun) continue;

    try {
      await applyPlan(client, item, plan, site.locales, questionModelId);
      updated += 1;
      console.log(`  applied: ${plan.handle}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (/INVALID_DRAFT/i.test(message)) {
        console.warn(`  publish skipped: ${plan.handle} (${message})`);
        updated += 1;
      } else {
        throw error;
      }
    }
  }

  console.log(
    `\nDone. scanned=${scanned} skip=${skipped} ${dryRun ? `wouldUpdate=${wouldUpdate}` : `updated=${updated}`}`,
  );
}
