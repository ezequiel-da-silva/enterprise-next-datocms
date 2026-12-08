---
name: search-visibility
description: >-
  Glossary and routing for SEO, AEO, GEO, AIO, and SXO in next-dato. Use when
  the user mentions AI search, answer engines, generative engines, AI Overviews,
  search experience, or how visibility work maps to existing metadata/JSON-LD.
  Implementation stays in seo-aeo-feature + web-excellence — this skill does not
  invent parallel APIs.
---

# Search visibility (SEO / AEO / GEO / AIO / SXO)

**Implement code with:** [seo-aeo-feature](../seo-aeo-feature/SKILL.md)  
**Rules:** `.cursor/rules/web-excellence.mdc`  
**Gates:** [docs/QUALITY-GATES.md](../../../docs/QUALITY-GATES.md) § SEO and § AEO/GEO  
**UX overlap:** [ux-audit](../ux-audit/SKILL.md)

## Glossary → what to do here

| Term | Meaning (practical) | next-dato action |
|------|---------------------|------------------|
| **SEO** | Crawl/index, rankings, classic SERP | `generateMetadata`, sitemap, robots, `buildDatoPageMetadata` / `buildMetadata` via **seo-aeo-feature** |
| **AEO** | Answer engines (featured snippets, FAQ-style answers) | FAQ/HowTo/Product JSON-LD, semantic specs/size guide HTML — **seo-aeo-feature** + QUALITY-GATES §5 |
| **GEO** | Generative engine optimization (citations, clear entities) | Quotable facts in HTML (`<dl>`, tables), Organization/WebSite graph, avoid image-only product facts |
| **AIO** | AI Overviews / AI-mediated answers | Same as AEO/GEO: concise on-page answers, schema, trustworthy entities — no keyword stuffing |
| **SXO** | Search + experience | Visibility only works if the page is usable; run **ux-audit** for CTA hierarchy, fold, empty states |

## Workflow

1. Classify the ask with the table above (often more than one term applies).
2. For **implementation** (metadata, JSON-LD, sitemap): open **seo-aeo-feature** and `src/lib/seo/` builders — do **not** add a second metadata stack.
3. For **content/structure** that helps GEO/AIO: prefer CMS blocks + semantic HTML already used on PDP/CMS pages.
4. For **SXO / “feels like AI spam” UX**: **ux-audit** + `ui-visual.mdc`; user `frontend-design` skill is advisory only and **defers** to repo tokens.
5. Self-check against QUALITY-GATES SEO + AEO/GEO before merge.

## Anti-patterns

- Inventing new JSON-LD injectors outside `JsonLdScript` / `JsonLdScriptSync` (CSP nonce)
- Marketing “GEO tools” that bypass Dato SEO fields or `src/lib/seo/`
- Treating AIO/SXO as separate product features instead of routing to existing skills
