/**
 * Adds optional Legal / Organization fields on singleton `global_setting`
 * (razão social, CNPJ, endereço, suporte, sameAs URLs).
 *
 * Idempotent: creates fieldset + fields only when missing. Leaves values empty —
 * never seeds a fake CNPJ. Empty CMS values omit footer + Organization JSON-LD keys.
 *
 *   npx datocms cma:script scripts/setup-global-setting-legal.ts --profile=staging
 *   npx datocms cma:script scripts/setup-global-setting-legal.ts --profile=default
 */
import { ApiError, type ApiTypes } from "@datocms/cma-client-node";
import type { Client } from "datocms/lib/cma-client-node";

const MODEL = "global_setting";
const FIELDSET_TITLE = "Legal / Organization";
const FIELDSET_HINT =
  "Dados legais e de atendimento (Decreto 7.962/2013). Opcionais — vazios não aparecem no rodapé nem no JSON-LD Organization. Não inventar CNPJ.";

type FieldSpec = {
  apiKey: string;
  label: string;
  fieldType: "string" | "text";
  hint: string;
  appearance?: ApiTypes.FieldCreateSchema["appearance"];
};

const FIELDS: FieldSpec[] = [
  {
    apiKey: "legal_name",
    label: "Razão Social",
    fieldType: "string",
    hint: "Legal entity name (Organization.legalName). Leave empty to omit.",
  },
  {
    apiKey: "tax_id",
    label: "CNPJ / Tax ID",
    fieldType: "string",
    hint: "CNPJ or tax ID (Organization.taxID). Leave empty — never invent a number.",
  },
  {
    apiKey: "address",
    label: "Physical address",
    fieldType: "text",
    hint: "Registered / storefront street address for the footer and PostalAddress.",
  },
  {
    apiKey: "support_email",
    label: "Support email",
    fieldType: "string",
    hint: "Customer-service email (ContactPoint.email).",
    appearance: {
      editor: "single_line",
      parameters: {},
      addons: [],
    },
  },
  {
    apiKey: "support_phone",
    label: "Support phone",
    fieldType: "string",
    hint: "Customer-service phone (ContactPoint.telephone).",
  },
  {
    apiKey: "same_as",
    label: "Organization sameAs URLs",
    fieldType: "text",
    hint: "One https URL per line for Organization.sameAs (merged with Navigation social links).",
  },
];

async function fieldExists(client: Client, apiKey: string): Promise<boolean> {
  try {
    await client.fields.find(`${MODEL}::${apiKey}`);
    return true;
  } catch (error) {
    if (error instanceof ApiError && (error.response.status === 404 || error.response.status === 422)) {
      return false;
    }
    throw error;
  }
}

async function ensureFieldset(client: Client, modelId: string): Promise<string> {
  const list = await client.fieldsets.list(modelId);
  const existing = list.find((fs) => fs.title === FIELDSET_TITLE);
  if (existing) {
    console.log(`  fieldset ok: ${FIELDSET_TITLE}`);
    return existing.id;
  }
  const created = await client.fieldsets.create(modelId, {
    title: FIELDSET_TITLE,
    hint: FIELDSET_HINT,
    collapsible: true,
    start_collapsed: false,
  });
  console.log(`  fieldset criado: ${FIELDSET_TITLE}`);
  return created.id;
}

async function ensureField(
  client: Client,
  modelId: string,
  fieldsetId: string,
  spec: FieldSpec,
): Promise<void> {
  if (await fieldExists(client, spec.apiKey)) {
    console.log(`  campo já existe: ${MODEL}::${spec.apiKey}`);
    try {
      await client.fields.update(`${MODEL}::${spec.apiKey}`, {
        fieldset: { type: "fieldset", id: fieldsetId },
      });
    } catch {
      /* fieldset reassignment best-effort */
    }
    return;
  }

  const body = {
    label: spec.label,
    api_key: spec.apiKey,
    field_type: spec.fieldType,
    localized: false,
    hint: spec.hint,
    fieldset: { type: "fieldset", id: fieldsetId },
    appearance:
      spec.appearance ??
      ({
        editor: spec.fieldType === "text" ? "textarea" : "single_line",
        parameters: {},
        addons: [],
      } as ApiTypes.FieldCreateSchema["appearance"]),
  } as ApiTypes.FieldCreateSchema;

  try {
    await client.fields.create(modelId, body);
    console.log(`  campo criado: ${MODEL}::${spec.apiKey}`);
  } catch (error) {
    if (error instanceof ApiError && error.response.status === 422) {
      console.log(`  campo já existe (422): ${MODEL}::${spec.apiKey}`);
      return;
    }
    throw error;
  }
}

export default async function setupGlobalSettingLegal(client: Client): Promise<void> {
  const site = await client.site.find();
  console.log(`Site ${site.id} (${site.name})`);

  const model = await client.itemTypes.find(MODEL);
  const fieldsetId = await ensureFieldset(client, model.id);

  for (const spec of FIELDS) {
    await ensureField(client, model.id, fieldsetId, spec);
  }
}
