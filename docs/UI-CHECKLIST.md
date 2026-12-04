# UI visual checklist

Use before closing a UI / CMS-block change. Rules: [`.cursor/rules/ui-visual.mdc`](../.cursor/rules/ui-visual.mdc) (tokens/surfaces) and [`.cursor/rules/ux-principles.mdc`](../.cursor/rules/ux-principles.mdc) (cognitive UX). Skill: [`.cursor/skills/ux-audit/SKILL.md`](../.cursor/skills/ux-audit/SKILL.md). Tokens: [`src/config/theme.config.ts`](../src/config/theme.config.ts).

## Agent + Playwright MCP

When finishing a new or redesigned surface, run Playwright against `http://localhost:3000` (or the locale under test), capture **desktop 1440px** and **mobile 390px**, then answer:

1. **Surface stack** — Any node with `border` + `ring` + `shadow` (and/or `backdrop-blur`) together? Reduce to one outline (`border border-border` + `bg-card`) or remove the card.
2. **Type hierarchy** — Titles use `.type-display` / `.type-heading` (or equivalent `text-foreground` + `tracking-tight`)? Lead/body use `text-muted-foreground`, not muted titles?
3. **Headings** — One `h1` per page; section titles as `h2` (cards under a section heading may be `h3`).
4. **Width** — Content uses `<Container>` so side gutters align with the header logo row (no hand-rolled `max-w-* px-*` wrappers).
5. **Vertical rhythm** — Spacing matches neighbouring CMS blocks (`my-12` / existing section padding); no random tight `my-4` on new section roots.
6. **Viewports** — Screenshot at **1440** and **390**; cards that look fine on desktop must not collapse or overflow on mobile.
7. **LCP** — Home/CMS: hero `DatoResponsivePicture` with `priority` where it is LCP; overlay text readable without stacking glass on the copy panel. PDP: gallery image uses matching `preload()` + `decoding="sync"` (not the hero block pattern).

## Quick anti-patterns

| Avoid | Prefer |
|-------|--------|
| `rounded-3xl` + `shadow-xl` + `ring-1` + blur | `rounded-xl border border-border bg-card` |
| `bg-purple-*` / violet–indigo gradients | Semantic tokens only |
| Card around every text block | Gap / space-y grouping |
| Invented `max-w-6xl px-4 sm:px-6` | `<Container size="lg">` |

## Palette 60-30-10 ("Autoridade Moderna e Tecnologica")

Tokens: `src/config/theme.config.ts` (HEX -> HSL). Contrast is asserted in `src/config/theme.config.test.ts`; axe runs in light **and** dark (`e2e/a11y.spec.ts`, `e2e/header-search.spec.ts`).

| Share | Tokens | Use |
|-------|--------|-----|
| 60% | `background`, `card`, `popover`, `muted`, `border`, `input` | Surfaces |
| 30% | `foreground`, `secondary`, `muted-foreground` | Structure, type, neutral badges (NEW / LIMITED / PRO MODEL, step numbers, active filter chip) |
| 10% | `primary`, `primary-hover`, `accent`, `ring` | **Conversion only** |

- `bg-primary` is reserved for: Add-to-cart / Shop buttons (`Button` primary), gamified cart bar, `2x Pontos` chip, `% OFF` pills, cart/wishlist counters, popular-plan badge, primary CTA banner. Everything else uses `bg-secondary` / `bg-muted`.
- `text-primary` is **not** used for links or decoration: links are `text-foreground underline underline-offset-4`.
- Soft highlights (offer block, volume selector, cart line chip, combobox hover) use `bg-accent text-accent-foreground`.
- Hover for primary fills is `hover:bg-primary-hover` (not `/90`).
- Keyboard focus uses `ring` (amethyst).
- Dark `primary` is `#A78BFA` (not `#8B5CF6`): `#0F172A` on `#8B5CF6` is 4.22:1 (< AA); on `#A78BFA` it is 6.56:1. `ring` stays `#8B5CF6` (4.45:1, >= 3:1).
- `border` / `input` (`#E2E8F0` on `#F8FAFC`, 1.18:1) are decorative dividers; form fields rely on their label and focus ring.
- Intentional exceptions (commented in code): black/white scrims over photos (hero, CTA overlay, feature grid), amber stars / low stock / draft bar, lightbox `bg-black`.
- `.type-heading` / `.type-lead` live in `@layer utilities`: to recolor them on a coloured surface use the important form (`text-primary-foreground!`).
## UX close-out

Also run the short checklist at the bottom of [`ux-principles.mdc`](../.cursor/rules/ux-principles.mdc) (Jakob chrome, one primary CTA, touch targets, contrast/links, empty/loading, semantic specs, policy copy vs `market_policy`).
