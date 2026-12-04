#!/usr/bin/env node
/**
 * Creates (or updates) one Shopify automatic discount per volume tier so checkout honors the
 * prices the PDP shows (`VOLUME_TIERS` in `src/core/use-cases/volume-pricing.ts`).
 *
 * Idempotent: discounts are matched by title (`next-dato volume <minQty>+`); an existing one is
 * updated only when its percentage or minimum quantity drifted. Tiers with 0% or B2B-locked are
 * skipped. The PDP is display-only — without these discounts the cart charges the full price.
 *
 * Requires the Admin API scope `write_discounts` (add it to `shopify.app.toml`, then
 * `npx shopify app deploy` and update the app in the store).
 *
 * Usage:
 *   npm run shopify:volume-discount -- --dry-run
 *   npm run shopify:volume-discount
 *
 * Auth: `SHOPIFY_STORE_DOMAIN` plus either `SHOPIFY_ADMIN_ACCESS_TOKEN` or
 * `SHOPIFY_CLIENT_ID` + `SHOPIFY_API_SECRET_KEY` (client credentials). Needs Node >= 22.18
 * (imports the `.ts` tier table directly).
 */
import { readFileSync } from "node:fs";

/** Keep in sync with `src/infra/shopify/api-version.ts`. */
const ADMIN_API_VERSION = "2026-07";
const TITLE_PREFIX = "next-dato volume ";

function loadEnvFile() {
  try {
    for (const line of readFileSync(".env", "utf8").split("\n")) {
      const match = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    /* env already provided by the shell */
  }
}

function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error(`volume-discount — falta ${name} (.env ou ambiente)`);
    process.exit(1);
  }
  return value;
}

function normalizeDomain(raw) {
  return raw.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
}

async function resolveToken(domain) {
  const override = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim();
  if (override) return override;
  const response = await fetch(`https://${domain}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: requireEnv("SHOPIFY_CLIENT_ID"),
      client_secret: requireEnv("SHOPIFY_API_SECRET_KEY"),
    }),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.access_token) {
    console.error(`volume-discount — token Admin recusado (${response.status}): ${json?.error_description ?? json?.error ?? "sem detalhe"}`);
    process.exit(1);
  }
  return json.access_token;
}

async function loadTiers() {
  try {
    const mod = await import("../src/core/use-cases/volume-pricing.ts");
    return mod.VOLUME_TIERS.filter((tier) => tier.discountPercent > 0 && !tier.isB2bLocked);
  } catch (err) {
    console.error("volume-discount — não consegui importar VOLUME_TIERS (Node >= 22.18):", err?.message ?? err);
    process.exit(1);
  }
}

const LIST_QUERY = /* GraphQL */ `
  query ListVolumeDiscounts {
    automaticDiscountNodes(first: 100) {
      nodes {
        id
        automaticDiscount {
          __typename
          ... on DiscountAutomaticBasic {
            title
            minimumRequirement {
              __typename
              ... on DiscountMinimumQuantity {
                greaterThanOrEqualToQuantity
              }
            }
            customerGets {
              value {
                __typename
                ... on DiscountPercentage {
                  percentage
                }
              }
            }
          }
        }
      }
    }
  }
`;

const CREATE_MUTATION = /* GraphQL */ `
  mutation CreateVolumeDiscount($input: DiscountAutomaticBasicInput!) {
    discountAutomaticBasicCreate(automaticBasicDiscount: $input) {
      automaticDiscountNode {
        id
      }
      userErrors {
        field
        message
        code
      }
    }
  }
`;

const UPDATE_MUTATION = /* GraphQL */ `
  mutation UpdateVolumeDiscount($id: ID!, $input: DiscountAutomaticBasicInput!) {
    discountAutomaticBasicUpdate(id: $id, automaticBasicDiscount: $input) {
      automaticDiscountNode {
        id
      }
      userErrors {
        field
        message
        code
      }
    }
  }
`;

async function adminRequest({ domain, token }, query, variables) {
  const response = await fetch(`https://${domain}/admin/api/${ADMIN_API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "content-type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({ query, variables }),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok || json?.errors) {
    const detail = JSON.stringify(json?.errors ?? json).slice(0, 400);
    const hint = /access denied|write_discounts|read_discounts/i.test(detail)
      ? "\n  → falta o scope write_discounts: adiciona-o ao shopify.app.toml, `npx shopify app deploy` e atualiza a app na loja."
      : "";
    console.error(`volume-discount — Admin API falhou (${response.status}): ${detail}${hint}`);
    process.exit(1);
  }
  return json.data;
}

function buildInput(tier) {
  return {
    title: `${TITLE_PREFIX}${tier.minQty}+`,
    startsAt: new Date().toISOString(),
    // Volume tiers replace each other (best one wins); shipping stays combinable.
    combinesWith: { productDiscounts: false, orderDiscounts: false, shippingDiscounts: true },
    minimumRequirement: { quantity: { greaterThanOrEqualToQuantity: String(tier.minQty) } },
    customerGets: { value: { percentage: tier.discountPercent / 100 }, items: { all: true } },
  };
}

function isUpToDate(node, tier) {
  const discount = node.automaticDiscount;
  const quantity = Number(discount.minimumRequirement?.greaterThanOrEqualToQuantity);
  const percentage = Number(discount.customerGets?.value?.percentage);
  return quantity === tier.minQty && Math.abs(percentage - tier.discountPercent / 100) < 1e-9;
}

async function main() {
  loadEnvFile();
  const dryRun = process.argv.includes("--dry-run");
  const domain = normalizeDomain(requireEnv("SHOPIFY_STORE_DOMAIN"));
  const tiers = await loadTiers();
  const auth = { domain, token: dryRun ? "" : await resolveToken(domain) };

  if (dryRun) {
    for (const tier of tiers) {
      console.log(`  [dry-run] ${TITLE_PREFIX}${tier.minQty}+ → ${tier.discountPercent}% a partir de ${tier.minQty} un.`);
    }
    return;
  }

  const data = await adminRequest(auth, LIST_QUERY, {});
  const existing = new Map(
    data.automaticDiscountNodes.nodes
      .filter((node) => node.automaticDiscount?.title?.startsWith(TITLE_PREFIX))
      .map((node) => [node.automaticDiscount.title, node]),
  );

  let failures = 0;
  for (const tier of tiers) {
    const input = buildInput(tier);
    const current = existing.get(input.title);
    if (current && isUpToDate(current, tier)) {
      console.log(`  ok      ${input.title} (já configurado)`);
      continue;
    }
    const result = current
      ? await adminRequest(auth, UPDATE_MUTATION, { id: current.id, input })
      : await adminRequest(auth, CREATE_MUTATION, { input });
    const payload = result.discountAutomaticBasicUpdate ?? result.discountAutomaticBasicCreate;
    if (payload.userErrors.length > 0) {
      failures += 1;
      console.error(`  FAIL    ${input.title} — ${payload.userErrors.map((e) => e.message).join("; ")}`);
      continue;
    }
    console.log(`  ${current ? "updated" : "created"} ${input.title}`);
  }

  console.log(`volume-discount — concluído (${failures} falha(s))`);
  if (failures > 0) process.exit(1);
}

await main();
