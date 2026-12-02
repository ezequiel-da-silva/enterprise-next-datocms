import { Client } from "datocms/lib/cma-client-node";

/**
 * PLP view/pagination labels + mega-menu shop-all on `ui_string`.
 *
 * Seed empty fields:
 *   npx datocms cma:script scripts/seed-ui-strings.ts --profile=staging|default
 */

type Spec = { key: string; label: string; hint?: string; fieldset: "catalog" | "chrome" };

const FIELDS: Spec[] = [
  {
    key: "catalog_view_mode_label",
    label: "Catalog view mode label",
    hint: "Accessible name for the grid/list toggle.",
    fieldset: "catalog",
  },
  {
    key: "catalog_view_grid",
    label: "Catalog view grid",
    hint: "Grid layout toggle label.",
    fieldset: "catalog",
  },
  {
    key: "catalog_view_list",
    label: "Catalog view list",
    hint: "List layout toggle label.",
    fieldset: "catalog",
  },
  {
    key: "catalog_pagination_nav",
    label: "Catalog pagination nav",
    hint: "Accessible name for the pagination region.",
    fieldset: "catalog",
  },
  {
    key: "catalog_pagination_previous",
    label: "Catalog pagination previous",
    hint: "Previous page control.",
    fieldset: "catalog",
  },
  {
    key: "catalog_pagination_next",
    label: "Catalog pagination next",
    hint: "Next page control.",
    fieldset: "catalog",
  },
  {
    key: "catalog_pagination_status",
    label: "Catalog pagination status",
    hint: "Use {page} and {pageCount}. Empty = code default.",
    fieldset: "catalog",
  },
  {
    key: "chrome_mega_menu_shop_all",
    label: "Chrome mega menu shop all",
    hint: "Footer CTA in the Shop mega-menu (collections index).",
    fieldset: "chrome",
  },
];

async function findField(client: Client, pointer: string) {
  try {
    return await client.fields.find(pointer);
  } catch {
    return null;
  }
}

export default async function catalogViewPaginationChromeShopAllUiStrings(
  client: Client,
): Promise<void> {
  const model = await client.itemTypes.find("ui_string");
  const fieldsets = await client.fieldsets.list(model.id);

  const catalogFieldset =
    fieldsets.find((fs) => fs.title === "Catalog filters") ??
    (await client.fieldsets.create(model.id, {
      title: "Catalog filters",
      hint: "Facets e ordenação nas PLPs / listagens Shopify. Vazio = texto padrão do código.",
      collapsible: true,
      start_collapsed: false,
    }));

  const chromeFieldset =
    fieldsets.find((fs) => fs.title === "Chrome & footer") ??
    (await client.fieldsets.create(model.id, {
      title: "Chrome & footer",
      hint: "Header announcement strip and footer trust copy.",
      collapsible: true,
      start_collapsed: false,
    }));

  for (const spec of FIELDS) {
    const pointer = `ui_string::${spec.key}`;
    if (await findField(client, pointer)) {
      console.log(`  já existe: ${pointer}`);
      continue;
    }
    const fieldset = spec.fieldset === "catalog" ? catalogFieldset : chromeFieldset;
    await client.fields.create(model.id, {
      label: spec.label,
      api_key: spec.key,
      field_type: "string",
      localized: true,
      fieldset: { type: "fieldset", id: fieldset.id },
      hint: spec.hint ?? null,
      validators: { length: { max: 160 } },
      appearance: {
        editor: "single_line",
        parameters: { heading: false, placeholder: null },
        addons: [],
      },
    });
    console.log(`  criado: ${pointer}`);
  }
}
