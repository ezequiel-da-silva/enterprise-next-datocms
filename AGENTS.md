<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md — next-dato

Single entry point for AI agents working in this repository.

## Stack

- **Next.js 16** App Router, **React 19** Server Components
- **DatoCMS** (CDA + draft preview)
- **Tailwind CSS v4**, TypeScript, **Vitest**
- CSP with per-request nonce ([`src/proxy.ts`](src/proxy.ts))

## Architecture (short)

| Layer | Path | Notes |
|-------|------|--------|
| Routes | `src/app/` | RSC pages, API routes, Server Actions |
| UI | `src/components/` | atoms → molecules → patterns → sections; layout via `Container` |
| Pure helpers | `src/lib/` | SEO, Dato field parsers, a11y, security utils |
| Domain | `src/core/` | entities + use-cases — **no React/Next** |
| I/O | `src/infra/` | Dato fetch, GraphQL, external integrations |

Full diagram: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Mandatory commands

| When | Command |
|------|---------|
| Always before merge | `npm run typecheck` · `npm test` · `npm run lint` |
| UI / routes / layout changed | `npm run build` |
| GraphQL or Dato schema changed | `npm run codegen` (queries only) or `npm run codegen:from-dato` (Dato model changed) |
| Proxy / API / auth changed | `npm run security:check` |
| Full local gate | `npm run check-all` (`codegen:check` · typecheck · test · lint · `security:audit` · build) |
| E2E smoke (needs build + Chromium) | `npm run build && npm run test:e2e` |
| Opt-in shop / GA4 E2E | `npm run test:e2e:shop` · `npm run test:e2e:ga` (`E2E_SHOP=1`, `.env.prod`) |

Copy [`.env.example`](.env.example) to `.env` for CMS (CDA tokens). `npm run codegen` is offline; `codegen:schema` needs the CDA token after Dato model changes.

CLI / schema / Agent Skills: `npx datocms login` then `whoami`. Project is linked via [`datocms.config.json`](datocms.config.json) (`siteId` `201057`). Do not put a CMA token in `DATOCMS_API_TOKEN`. Official Dato skills live in [`.agents/skills/`](.agents/skills/). Playbook: [docs/DATOCMS.md](docs/DATOCMS.md).

## Cursor rules (`.cursor/rules/`)

Always on: `architecture`, `git-conventions`. Attached by globs: `web-excellence` (UI/SEO), `ui-visual` (tokens, surfaces, type scale), `ux-principles` (32 leis de UX / psicologia cognitiva), `security` (proxy, API, actions, infra), `datocms-blocks`, `datocms-next`, `react-rsc`, `testing` — read the `.mdc` when touching those areas outside the globs. Visual close-out: [docs/UI-CHECKLIST.md](docs/UI-CHECKLIST.md). UX audit workflow: skill `ux-audit`.

## Project skills (`.cursor/skills/`)

- `add-datocms-block` — new Structured Text block workflow
- `pre-merge-quality` — run quality gates before PR
- `seo-aeo-feature` — metadata + JSON-LD
- `search-visibility` — SEO/AEO/GEO/AIO/SXO glossary → routes to `seo-aeo-feature` / `ux-audit`
- `shopify-headless-next-dato` — Storefront cart, webhooks, volume discounts, GA4, shop/GA E2E
- `ux-audit` — UI/flow review against UX laws (Jakob, Fitts, Peak-End, …)

Official DatoCMS skills: [`.agents/skills/`](.agents/skills/) (`datocms-cli`, `datocms-cma`, …).

Meta-skills (user + Cursor builtin): `find-skills` (discover/install from skills.sh) and `/create-skill` (author project skills under `.cursor/skills/`) — see [docs/AI-PLAYBOOK.md](docs/AI-PLAYBOOK.md) § Meta-skills; filter marketplace installs against this playbook before adding anything.

Playbook: [docs/AI-PLAYBOOK.md](docs/AI-PLAYBOOK.md) · Gates: [docs/QUALITY-GATES.md](docs/QUALITY-GATES.md) · GitHub: [docs/GITHUB.md](docs/GITHUB.md) · Security: [docs/SECURITY.md](docs/SECURITY.md) · Shopify: [docs/SHOPIFY.md](docs/SHOPIFY.md)

## Commercial pages (prefer CMS)

Before adding an App Router route: use a Dato `content_page` (or legal page) with modular blocks (`hero_section`, `faq_group`, `feature_grid`, content listing, …) and an idempotent CMA script under `scripts/setup-*.ts` when seeding. PDP FAQPage Q&A: `scripts/setup-product-qa.ts`. Custom routes only when Shopify/checkout/account semantics require them (Occam — `ux-principles`).

## RSC / `ui_string` boundaries

- Resolve `get*Copy` / `get-*` Dato fetchers in `src/app/` (or layout); pass **serializable** props into components.
- Never call `@/infra/datocms/get-*` from `src/components/` (eslint `no-restricted-imports`).
- Never pass server functions into Client Components (wishlist/cart copy, actions via props that are Server Actions only).

## Learned anti-patterns (do not repeat)

1. **Async Server Component inside sync parent** — e.g. `<SeoManager />` in sync `FaqGroupBlock`. Fix: async block + `JsonLdScriptSync`, or resolve nonce in async parent.
2. **`error.tsx` with `<html>` / `<body>`** — only [`global-error.tsx`](https://nextjs.org/docs/app/api-reference/file-conventions/error#global-error) may wrap full document. Route `error.tsx` = fragment/div only.
3. **`dynamic()` on Server Components** in Structured Text — import blocks directly.
4. **`SmartLink` inside `Button asChild`** — pass `tone="inherit"` so button colors are not overridden by `text-primary`.
5. **GraphQL drift** — update both [`queries.ts`](src/infra/datocms/queries.ts) and [`page-by-slug.graphql`](src/infra/datocms/graphql/page-by-slug.graphql), then codegen.
6. **Content Link drift in CMS blocks** — every ST block root needs a boundary; Structured Text needs a group; non-render string logic must use `readCdaStringForLogic()` / `stripStega()`; textless blocks need `_editingUrl @include(if: $withEditingUrl)` (unguarded `_editingUrl` breaks published reads — CDA requires `X-Base-Editing-Url`).
7. **`experimental.inlineCss` under prod nonce CSP** — leave it off in `next.config.ts`. Inlined `<style>` does not get a reliable nonce; Tailwind never applies and the contact honeypot smoke fails (`opacity` stays `1`). CSS must load via `/_next` `<link>` (`style-src 'self'`). See [docs/SECURITY.md](docs/SECURITY.md).

## Do not edit

- `src/infra/datocms/generated/**`
- `.env` or committed secrets
