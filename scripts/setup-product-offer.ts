/**
 * Seeds `product_page.oferta_hormozi_json` / `objecoes_belfort_json` (the Dato mirror of the
 * Shopify metafields `custom.oferta_hormozi` and `custom.objecoes_belfort`) so the PDP offer
 * card and merged Q&A render before the metafields exist in Shopify.
 *
 * Idempotent: only empty fields are written; `PRODUCT_OFFER_FORCE=1` overwrites. The next
 * Shopify product webhook / `npm run shopify:backfill` replaces the mirror with the real
 * metafield values, so keep the real copy in Shopify.
 *
 *   npx datocms cma:script scripts/setup-product-offer.ts --profile=staging
 *   npx datocms cma:script scripts/setup-product-offer.ts --profile=default
 *
 * Requires `migrations/1792300000_productPageHybridCommerceFields.ts`. Copy makes no price,
 * shipping or warranty-duration claims; adjust it in Shopify.
 */
import type { Client } from "datocms/lib/cma-client-node";
import { field, publishIfDraftModel } from "./lib/dato-script-helpers";

const PRODUCT_MODEL = "product_page";

const OFFER = {
  headline: "Everything you need to ride day one",
  valueProposition: "Built for riders who want one board that handles the whole mountain.",
  bonuses: [
    {
      title: "Size and flex guidance",
      description: "Ask us before you buy — we match the board to your weight, level and terrain.",
    },
  ],
  guaranteeTitle: "Buy with confidence",
  guaranteeDetails: "Not the right fit? See our refund policy for how returns and exchanges work.",
};

const OBJECTIONS = [
  {
    question: "Is it the right board for my riding level?",
    answer:
      "Check the flex and rider level in the specs above, then compare your weight with the size guide. If you are between sizes, message us and we will help you choose.",
  },
  {
    question: "What if it does not fit my setup?",
    answer:
      "Bindings and boots matter as much as the board. Share your gear with us before ordering and we will confirm compatibility.",
  },
];

export default async function setupProductOffer(client: Client): Promise<void> {
  const force = process.env.PRODUCT_OFFER_FORCE === "1";
  const [itemType] = (await client.itemTypes.list()).filter((t) => t.api_key === PRODUCT_MODEL);
  if (!itemType) {
    console.warn(`  modelo ${PRODUCT_MODEL} não encontrado — nada a fazer.`);
    return;
  }
  const keys = new Set((await client.fields.list(itemType.id)).map((f) => f.api_key));
  if (!keys.has("oferta_hormozi_json") && !keys.has("objecoes_belfort_json")) {
    console.warn("  campos *_json em falta — corra a migration productPageHybridCommerceFields.");
    return;
  }

  let updated = 0;
  for await (const item of client.items.listPagedIterator({ filter: { type: PRODUCT_MODEL } })) {
    const payload: Record<string, string> = {};
    if (keys.has("oferta_hormozi_json") && (force || !field(item, "oferta_hormozi_json"))) {
      payload.oferta_hormozi_json = JSON.stringify(OFFER);
    }
    if (keys.has("objecoes_belfort_json") && (force || !field(item, "objecoes_belfort_json"))) {
      payload.objecoes_belfort_json = JSON.stringify(OBJECTIONS);
    }
    if (Object.keys(payload).length === 0) continue;
    await client.items.update(item.id, payload);
    // Only re-publish records that were live; drafts stay drafts.
    if (field(item.meta, "status") === "published") {
      await publishIfDraftModel(client, await client.items.find(item.id), `product_page ${item.id}`);
    }
    updated += 1;
  }
  console.log(updated === 0 ? "  ofertas já preenchidas" : `  oferta/objeções gravadas em ${updated} produto(s)`);
}
