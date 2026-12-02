import { Client } from "datocms/lib/cma-client-node";

/**
 * Adds Phase 1 hybrid e-commerce fields to `product_page`:
 * - `shopify_status` (ACTIVE | ARCHIVED | DRAFT)
 * - `primary_collection_handle`
 * - `redirect_to_collection_on_archive`
 * - `oferta_hormozi_json`
 * - `objecoes_belfort_json`
 * - `cogs_usd`
 * - `ciclo_recompra_dias`
 * - `pontos_resgate`
 */

async function findField(client: Client, pointer: string) {
  try {
    return await client.fields.find(pointer);
  } catch {
    return null;
  }
}

export default async function productPageHybridCommerceFields(client: Client): Promise<void> {
  const model = await client.itemTypes.find("product_page");
  const fieldsets = await client.fieldsets.list(model.id);

  const fieldset =
    fieldsets.find((fs) => fs.title === "Hybrid commerce") ??
    (await client.fieldsets.create(model.id, {
      title: "Hybrid commerce",
      collapsible: true,
      start_collapsed: true,
    }));

  type FieldCreatePayload = Parameters<Client["fields"]["create"]>[1];

  const specs: FieldCreatePayload[] = [
    {
      api_key: "shopify_status",
      label: "Shopify status",
      field_type: "string",
      hint: "Synced from Shopify Admin (ACTIVE, ARCHIVED, DRAFT). Protects archived URLs from 404.",
      fieldset: { type: "fieldset", id: fieldset.id },
      validators: { enum: { values: ["ACTIVE", "ARCHIVED", "DRAFT"] } },
    },
    {
      api_key: "primary_collection_handle",
      label: "Primary collection handle",
      field_type: "string",
      hint: "Fallback collection handle used for 301 redirects or archived product vitrine.",
      fieldset: { type: "fieldset", id: fieldset.id },
    },
    {
      api_key: "redirect_to_collection_on_archive",
      label: "Redirect to collection on archive",
      field_type: "boolean",
      hint: "When true and product is ARCHIVED/DRAFT, permanently redirect (301) to the primary collection.",
      fieldset: { type: "fieldset", id: fieldset.id },
    },
    {
      api_key: "oferta_hormozi_json",
      label: "Oferta Hormozi (JSON)",
      field_type: "json",
      hint: "Synced from Shopify metafield custom.oferta_hormozi (value prop, anchor, bonuses, guarantee).",
      fieldset: { type: "fieldset", id: fieldset.id },
    },
    {
      api_key: "objecoes_belfort_json",
      label: "Objeções Belfort (JSON)",
      field_type: "json",
      hint: "Synced from Shopify metafield custom.objecoes_belfort (strategic Q&A array).",
      fieldset: { type: "fieldset", id: fieldset.id },
    },
    {
      api_key: "cogs_usd",
      label: "COGS (USD)",
      field_type: "float",
      hint: "Declared unit supplier cost in USD (custom.cogs_usd) for Remessa Conforme split fulfillment.",
      fieldset: { type: "fieldset", id: fieldset.id },
    },
    {
      api_key: "ciclo_recompra_dias",
      label: "Ciclo de recompra (dias)",
      field_type: "integer",
      hint: "Synced from custom.ciclo_recompra_dias (0, 30, 60 or 90).",
      fieldset: { type: "fieldset", id: fieldset.id },
    },
    {
      api_key: "pontos_resgate",
      label: "Pontos de resgate",
      field_type: "integer",
      hint: "Synced from custom.pontos_resgate (loyalty club points cost).",
      fieldset: { type: "fieldset", id: fieldset.id },
    },
  ];

  for (const spec of specs) {
    const existing = await findField(client, `product_page::${spec.api_key}`);
    if (existing) continue;
    await client.fields.create(model.id, spec);
  }
}
