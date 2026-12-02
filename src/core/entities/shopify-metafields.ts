import { z } from "zod";

export const hormoziOfferSchema = z.object({
  headline: z.string().min(1),
  valueProposition: z.string().min(1),
  anchorPriceBrl: z.number().nonnegative().optional(),
  bonuses: z
    .array(
      z.object({
        title: z.string().min(1),
        perceivedValueBrl: z.number().nonnegative().optional(),
        description: z.string().optional(),
      }),
    )
    .default([]),
  guaranteeTitle: z.string().min(1),
  guaranteeDetails: z.string().min(1),
});

export const belfortObjectionItemSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
});

export const belfortObjectionsSchema = z.array(belfortObjectionItemSchema);

export const shopifyProductStatusSchema = z.enum(["ACTIVE", "ARCHIVED", "DRAFT"]);

export type HormoziOffer = z.infer<typeof hormoziOfferSchema>;
export type BelfortObjectionItem = z.infer<typeof belfortObjectionItemSchema>;
export type ShopifyProductStatus = z.infer<typeof shopifyProductStatusSchema>;

export type ShopifySyncedMetafields = {
  ofertaHormozi: HormoziOffer | null;
  objecoesBelfort: BelfortObjectionItem[];
  cogsUsd: number | null;
  cicloRecompraDias: 0 | 30 | 60 | 90;
  pontosResgate: number;
};

export function parseJsonMetafield<T>(
  raw: unknown,
  schema: z.ZodType<T>,
): T | null {
  if (raw == null) return null;
  let candidate: unknown = raw;
  if (typeof raw === "string") {
    if (!raw.trim()) return null;
    try {
      candidate = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  const result = schema.safeParse(candidate);
  return result.success ? result.data : null;
}

export function normalizeRepurchaseCycle(
  raw: string | number | null | undefined,
): 0 | 30 | 60 | 90 {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (n === 30 || n === 60 || n === 90) return n;
  return 0;
}
