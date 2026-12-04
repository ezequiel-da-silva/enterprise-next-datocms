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

## Palette 60-30-10 (marinho real + indigo)

Tokens: `src/config/theme.config.ts` (HEX -> HSL). Contrast is asserted in `src/config/theme.config.test.ts`; axe runs in light **and** dark (`e2e/a11y.spec.ts`, `e2e/header-search.spec.ts`).

| Share | Tokens | Use |
|-------|--------|-----|
| 60% | `background`, `card`, `popover`, `muted`, `border`, `input` | Surfaces |
| 30% | `foreground` (`#172554` marinho real, not near-black), `secondary`, `muted-foreground` | Structure, type, active filter chip |
| 10% | `primary`, `primary-hover`, `accent`, `ring` | Conversion fills + soft indigo tints (`accent`) |

- `bg-primary` is reserved for: Add-to-cart / Shop buttons (`Button` primary), gamified cart bar, `2x Pontos` chip, `% OFF` pills, cart/wishlist counters, popular-plan badge, primary CTA banner. Everything else uses `bg-secondary` / `bg-muted`.
- `text-primary` is allowed only for brand accents on soft tiles (`bg-accent text-primary`: feature icons) and the pressed wishlist heart. Links stay `text-foreground underline underline-offset-4`.
- Informational badges (NEW / LIMITED / PRO MODEL, mega-menu pill, filter count) and step numbers use `bg-accent text-accent-foreground` -- never solid dark blocks over product photos. Offer block, volume selector, cart line chip and combobox hover use the same pair.
- Hover for primary fills is `hover:bg-primary-hover` (not `/90`).
- Keyboard focus uses `ring` (amethyst).
- Dark `primary` is `#818CF8`: `#0F172A` on it is 5.98:1 and it is 6.31:1 as text on `background`. Light `primary` `#4F46E5` has 6.29:1 with white (AA; hover `#4338CA` is 7.90:1). The original violet pair (`#6D28D9` / `#8B5CF6`) was dropped: two heavy dark masses (violet + near-black) made the page feel heavy.
- `border` / `input` (`#E2E8F0` on `#F8FAFC`, 1.18:1) are decorative dividers; form fields rely on their label and focus ring.
- Intentional exceptions (commented in code): black/white scrims over photos (hero, CTA overlay, feature grid), amber stars / low stock / draft bar, lightbox `bg-black`.
- `.type-heading` / `.type-lead` live in `@layer utilities`: to recolor them on a coloured surface use the important form (`text-primary-foreground!`).
## PDP conversion layout (`/[slug]/products/[handle]`)

- Buy box order (< `lg`): price → options → quantity stepper + **Buy now (primary)** → Add to cart (outline, secondary; still opens the cart drawer) → volume cards → trust lines → offer card. From `lg`: price → offer → options → volume cards → CTAs. Acceptance at 390x844: h1, price and Buy now bottom edge sit inside the first fold (`e2e/pdp-buybox.spec.ts`).
- Gallery: one DOM list; below `lg` a snap-x carousel with a `1 / N` indicator and `max-h-[34svh]` media, from `lg` main image + thumbnail strip (only with 2+ media).
- Sticky buy bar: bottom bar < `lg` (footer padding reserved via `body:has([data-product-sticky-bar]) footer` in `globals.css`), pinned under the header from `lg`; shows the quantity-aware total and `-X% OFF` with **Buy now** (one row, no wrap; boundingBox-checked in `e2e/pdp-buybox.spec.ts`).
- Specs and size guide are `rounded-2xl border bg-card p-6` cards side by side on `lg`; the size guide is closed below `lg` and opens from the `#product-size-guide` pill or URL hash.
- Reviews: two columns on `lg` (summary + histogram | list), "All / With photos" chips appear only when a review has `media`; Q&A shows the first 3 answers open and merges `objecoesBelfort` (deduped) into the FAQPage JSON-LD.
- Showcase: one list under one heading — recently viewed first, filled to 4 cards with related products (heading falls back to "You may also like" when nothing was viewed); peek carousel (`auto-cols-[46%]`) below `sm`.
- Volume tiers are display-only until `npm run shopify:volume-discount` has created the matching automatic discounts (see [SHOPIFY.md](SHOPIFY.md)).
## UX close-out

Also run the short checklist at the bottom of [`ux-principles.mdc`](../.cursor/rules/ux-principles.mdc) (Jakob chrome, one primary CTA, touch targets, contrast/links, empty/loading, semantic specs, policy copy vs `market_policy`).
