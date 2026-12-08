---
name: shopify-headless-next-dato
description: >-
  Shopify Headless workflows in next-dato: Storefront cart/checkout, Customer
  Account, webhooks, volume discounts, GA4 funnel/purchase, and opt-in shop/GA
  E2E. Use when editing cart, PDP commerce, Shopify infra, consent, or
  test:e2e:shop / test:e2e:ga.
---

# Shopify Headless (next-dato)

**Canonical ops doc:** [docs/SHOPIFY.md](../../../docs/SHOPIFY.md)  
**Security / CSP / consent:** [docs/SECURITY.md](../../../docs/SECURITY.md), `.cursor/rules/security.mdc`  
**Architecture:** `src/infra/shopify/**` (I/O) · domain pricing in `src/core/` · UI in `src/components/`

## Repo truth vs marketplace

- User skill `shopify-storefront-graphql` (Shopify toolkit) may inform **Storefront GraphQL shapes**.
- **Cookies, `src/proxy.ts` CSP, App Router routes, Server Actions, and env names in this repo win** over any marketplace snippet (Hydrogen, Liquid, Polaris admin are out of scope here).

## When to use

- Cart drawer / add-to-cart / buy-now / sticky buy bar
- Customer Account login/session
- Shopify webhooks (`orders/paid`, product sync)
- Volume tiers + `npm run shopify:volume-discount`
- GA4 ecommerce events or Measurement Protocol `purchase`
- Opt-in E2E: `E2E_SHOP=1`, `npm run test:e2e:shop`, `npm run test:e2e:ga`

## Workflow

1. Read the relevant section of [SHOPIFY.md](../../../docs/SHOPIFY.md) before changing code.
2. Keep Storefront (buyer) and Admin/Customer Account surfaces separate — do not mix tokens.
3. Third-party scripts (GA4, Shopify privacy) only after consent via `ConsentScript`; never load trackers before “Accept all”.
4. Confirmation page (`/{locale}/order/confirmation`) is `noindex` and must **not** fire browser `purchase` from `?order=` — `purchase` comes from webhook → Measurement Protocol.
5. Volume cards on the PDP are presentation (`VOLUME_TIERS`); checkout discounts need the Admin automatic discounts script.
6. Prefer existing Server Actions and infra clients; no new Shopify SDK paths without matching CSP + env in `.env.example` (user commits `.env*` manually if shell-guard blocks).

## Commands (opt-in)

```bash
npm run shopify:volume-discount -- --dry-run
npm run test:e2e:shop   # needs Storefront + SHOPIFY_CART_ENABLED + E2E_SHOP=1
npm run test:e2e:ga     # consent + view_item / add_to_cart (+ FAQPage)
```

## Anti-patterns

- Double-counting GA4 purchase (Shopify pixel + MP)
- Inventing BI/analytics layers in Next beyond the documented funnel
- Fetching Storefront from Client Components when a Server Action / RSC path exists
- Ignoring consent mode when adding new third-party hosts
