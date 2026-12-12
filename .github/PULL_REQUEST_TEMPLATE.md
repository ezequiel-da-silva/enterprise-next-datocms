<!--
Title must be Conventional Commits (English, imperative), same as the main commit:
  type(scope): description
Scopes: cms | ui | seo | deps | core | next | codegen | ci | …
See .cursor/rules/git-conventions.mdc
-->

## Summary

<!-- What changed / why / user or editor impact (3–5 sentences max) -->

## Breaking change

- [ ] No breaking change
- [ ] Breaking — Release Please major (`!` in the subject and/or `BREAKING CHANGE:` below)

<!-- BREAKING CHANGE: describe the incompatible change for consumers / CDA / schema -->

## Quality gates

See [docs/QUALITY-GATES.md](docs/QUALITY-GATES.md). CI runs `quality` (typecheck · test · lint · codegen:check); mark **N/A** when a local gate does not apply.

- [ ] `npm run typecheck` passes
- [ ] `npm test` passes
- [ ] `npm run lint` passes
- [ ] `npm run build` passes (UI / routes / layout) — or N/A
- [ ] `npm run codegen` / `codegen:from-dato` + generated files committed — or N/A
- [ ] `npm run security:check` (proxy / API / auth) — or N/A

## Pillar review

Check what applies. Leave unchecked and note **N/A** in Summary when out of scope (e.g. `chore(deps)` / `ci`).

- [ ] **Security** — no secrets; CSP/nonce respected; safe links (`security.mdc`)
- [ ] **Accessibility** — landmarks, focus, one h1, touch targets if UI changed
- [ ] **Performance** — image lazy/priority/sizes; minimal client JS
- [ ] **SEO** — metadata/canonical/noIndex if routes or pages changed
- [ ] **AEO** — JSON-LD correct if SEO/schema changed
- [ ] **Maintainability** — layer boundaries; `readCda*` / `resolve*` patterns
- [ ] **Testing** — unit tests for new pure logic

## Area notes

<!-- Optional — delete section if unused -->

- **CMS** — migrations / CDA queries / Content Link boundaries
- **Shopify** — Storefront secrets in CI for LHCI PLP; webhooks / cart paths

## Test plan

- [ ] Steps a reviewer can run (paths / locales / commands):
- [ ] Screenshots or recording (UI / layout) — or N/A
- [ ] Risk / rollback (one line if non-trivial) — or N/A
