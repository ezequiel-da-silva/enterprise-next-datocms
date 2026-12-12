/**
 * Idempotent: clear global_setting title_404 / description_404 when they contain
 * placeholder "teste" strings.
 *
 *   npx datocms cma:script scripts/fix-global-404-copy.ts --profile=default
 */
import type { Client } from "datocms/lib/cma-client-node";

const TEST_RE = /teste/i;

type GlobalSettingFields = {
  id: string;
  title_404: string | null;
  description_404: { schema: string; document: object } | null;
};

function readSetting(record: { id: string; [key: string]: string | null | object | undefined }): GlobalSettingFields {
  const title = record.title_404;
  const description = record.description_404;
  return {
    id: record.id,
    title_404: typeof title === "string" ? title : null,
    description_404:
      description && typeof description === "object"
        ? (description as { schema: string; document: object })
        : null,
  };
}

export default async function fixGlobal404Copy(client: Client): Promise<void> {
  const site = await client.site.find();
  console.log(`Site ${site.id} (${site.name})`);

  const records = await client.items.list({
    filter: { type: "global_setting" },
    version: "current",
  });

  let updated = 0;
  for (const raw of records) {
    const record = readSetting(raw as { id: string; [key: string]: string | null | object | undefined });
    const patch: { title_404?: null; description_404?: null } = {};

    if (record.title_404 && TEST_RE.test(record.title_404)) {
      patch.title_404 = null;
    }
    if (record.description_404 && TEST_RE.test(JSON.stringify(record.description_404))) {
      patch.description_404 = null;
    }

    if (!("title_404" in patch) && !("description_404" in patch)) {
      console.log(`  skip ${record.id} (clean)`);
      continue;
    }

    await client.items.update(record.id, patch);
    await client.items.publish(record.id);
    updated += 1;
    console.log(`  cleaned ${record.id}`, Object.keys(patch));
  }

  console.log(`done — updated ${updated}/${records.length}`);
}