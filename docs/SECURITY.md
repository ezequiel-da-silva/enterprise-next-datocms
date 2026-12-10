# Segurança — next-dato

Guia operacional para validar CSP, headers HTTP, dependências e rotas sensíveis. Regras do projeto: [`.cursor/rules/security.mdc`](../.cursor/rules/security.mdc). Integração Shopify (env privadas, HMAC): [SHOPIFY.md](./SHOPIFY.md).

## Scripts npm

| Script | O que faz |
|--------|-----------|
| `npm run security:audit` | `npm audit --omit=dev` — falha em vulnerabilidades **high**/**critical** no código **enviado para produção** |
| `npm run security:audit:all` | `npm audit` na árvore completa (inclui devDependencies) — informativo |
| `npm run security:headers` | Valida headers em `GET /` e smoke tests em `/api/draft` |
| `npm run security:check` | Audit + headers (headers exigem servidor a correr) |

### Por que o audit é `--omit=dev`

O gate ([`security:audit`](../package.json)) cobre apenas dependências de produção — é o que corre no browser/servidor. As `devDependencies` (Lighthouse CI, Playwright, codegen) não são enviadas para produção e geram ruído sem correção a montante.

Caso concreto: `@lhci/cli` → `lighthouse` → `puppeteer-core` → `@puppeteer/browsers` → `extract-zip` ([GHSA-jmr9-qjv8-65gv](https://github.com/advisories/GHSA-jmr9-qjv8-65gv), symlink path traversal). O `extract-zip@2.0.1` é a **última versão publicada** e ainda é a afetada — não há upgrade que resolva, e `npm audit fix --force` só faria downgrade do `@lhci/cli` (breaking). Na prática, o `extract-zip` só descompacta o download oficial do Chrome for Testing (Google) durante a instalação do browser no CI — origem confiável, sem input de terceiros.

Corre `npm run security:audit:all` periodicamente para reavaliar; quando houver `extract-zip` corrigido (ou `@puppeteer/browsers`/`@lhci/cli` que o adote), promover para o gate ou adicionar `override`.

### Headers e API (local)

O proxy em [`src/proxy.ts`](../src/proxy.ts) aplica CSP estrita e HSTS só quando o processo do Next corre com **`NODE_ENV=production`**.

### CSP, Next e entrega de CSS

- **Rotas públicas (ISR):** CSP **estática** só na **resposta** (sem nonce no pedido). `script-src 'self' 'unsafe-inline'` — o Flight do Next precisa de inline sem nonce; **não** misturar `sha256-…` (desliga `'unsafe-inline'` no CSP2+). Boot do tema via [`ThemeBootScript`](../src/components/atoms/theme-boot-script.tsx) em `[slug]/(site)/layout` → [`/theme-boot.js`](../src/app/theme-boot.js/route.ts); tokens em [`/theme-vars.css`](../src/app/theme-vars.css/route.ts) (`style-src 'self'`).
- **Sessão / draft / `/api`:** CSP com **nonce** no pedido e na resposta (`strict-dynamic` em prod). Em `[slug]/(session)/layout`, o mesmo `ThemeBootScript` recebe `getNonce()` — sem nonce o browser bloqueia `/theme-boot.js` sob `strict-dynamic`.
- **Não** enviar `X-Frame-Options`: conflita com `frame-ancestors` (preview embutido do DatoCMS). O smoke [`security:headers`](../scripts/check-security-headers.mjs) exige XFO ausente e `frame-ancestors` presente.
- **Não** activar `experimental.inlineCss` sob CSP restrita: o Next ainda não carimba nonce de forma fiável nos `<style>` inlined. Ver comentário em [`next.config.ts`](../next.config.ts).
- Skills oficiais Dato que mostram CSP em `next.config.js` **não** se aplicam a este repo — a CSP vive só no proxy.

Hosts de terceiros entram na CSP só quando a env correspondente existe: GA4 (`GA_MEASUREMENT_ID`) e Shopify Customer Privacy (`SHOPIFY_STOREFRONT_PUBLIC_TOKEN`). Os dois scripts só carregam depois da escolha no banner de cookies ([SHOPIFY.md → Consentimento de cookies](./SHOPIFY.md#consentimento-de-cookies)). `SHOPIFY_STOREFRONT_PUBLIC_TOKEN` é o único token que chega ao browser, e tem de ser o **público**.

O Vercel Speed Insights (Web Vitals de usuários reais) também só monta depois de "Aceitar todos". Reporta para `/_vercel/speed-insights/*` no mesmo origin, então a CSP só ganha `https://va.vercel-scripts.com` quando ele está ativo (`VERCEL=1` ou `SPEED_INSIGHTS_ENABLED=1`).

### Logs de erro

Erros críticos de servidor passam por `logError`/`logWarn` ([`src/infra/observability/log-error.ts`](../src/infra/observability/log-error.ts)): uma linha JSON `{ ts, env, level, scope, message, detail?, context?, error? }`. Em produção `error` leva só o nome (o texto cru pode trazer payloads); `detail` fica, porque a Shopify nomeia o scope em falta. Na Vercel, filtra em Logs por `scope` (`webhook.shopify.product`, `webhook.datocms.*`, `account.callback`, `action.cart`, `contact.send`, `security.rate-limit`, `cms.*`, `shopify.admin-*`) ou por `level:error`, e liga um Log Drain ou alerta a esse filtro.

```bash
npm run build
npm run start:prod
```

Pare qualquer `next dev` na mesma porta antes de testar headers.

Noutro terminal:

```bash
# Opcional: mesmo secret que no .env para testes 401/422 completos
export DATOCMS_PREVIEW_SECRET=preview-secret
export SECURITY_BASE_URL=http://127.0.0.1:3000
NODE_ENV=production npm run security:headers
```

Variáveis úteis:

- `SECURITY_BASE_URL` — default `http://127.0.0.1:3000`
- `SECURITY_TIMEOUT_MS` — default `10000`
- `DATOCMS_PREVIEW_SECRET` / `SECURITY_TEST_SECRET` — testes de draft com secret inválido e open redirect

### Copiar variáveis de ambiente

```bash
cp .env.example .env
# Preencher tokens DatoCMS — nunca commitar .env
```

## CI (GitHub Actions)

Permissões do `GITHUB_TOKEN` (Release Please) e proteção de branches: [GITHUB.md](./GITHUB.md). Secrets DatoCMS abaixo.

Workflow: [`.github/workflows/security.yml`](../.github/workflows/security.yml)

1. `npm run security:audit`
2. `npm run build` (requer rede; recomenda-se secret `DATOCMS_API_TOKEN` no repositório)
3. `npm run start:prod` em background (como [`.github/workflows/security.yml`](../.github/workflows/security.yml))
4. `npm run security:headers` com `NODE_ENV=production`

Secrets opcionais no GitHub (**Settings → Secrets and variables → Actions**):

| Secret | Uso |
|--------|-----|
| `DATOCMS_API_TOKEN` | Build/SSG com dados reais do CMS |
| `DATOCMS_DRAFT_CDA_TOKEN` | Se o build precisar de rascunhos |
| `DATOCMS_PREVIEW_SECRET` | Smoke tests 401/422 no draft (CI usa fallback se ausente) |
| `DATOCMS_REVALIDATE_SECRET` | Não usado no CI; obrigatório em produção para `POST /api/revalidate` e `POST /api/webhooks/datocms/product-page` |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Opcional — nightly [`e2e-shop.yml`](../.github/workflows/e2e-shop.yml) (conversão + filtros); job faz skip se ausente |
| `SHOPIFY_STORE_DOMAIN` | Opcional — mesmo job shop E2E (domínio `*.myshopify.com`) |
| `SHOPIFY_CLIENT_ID` | Opcional — shop E2E / app credentials no build |
| `SHOPIFY_API_SECRET_KEY` | Opcional — shop E2E (nunca logar o valor) |
| `SHOPIFY_CHECKOUT_DOMAIN` | Opcional — asserção do host de checkout no `shop-cart` |

## Ferramentas externas (staging / produção)

Com HTTPS e domínio público:

- [Mozilla Observatory](https://observatory.mozilla.org/)
- [securityheaders.com](https://securityheaders.com/)
- [CSP Evaluator](https://csp-evaluator.withgoogle.com/) — colar o header `Content-Security-Policy` da resposta
- [SSL Labs](https://www.ssllabs.com/ssltest/) — TLS do hosting
- [OWASP ZAP](https://www.zaproxy.org/) — varredura dinâmica (localhost ou staging)

## Checklist manual

- [ ] Lighthouse **Best Practices** e **Security** em `npm run build && npm run start:prod` (não em `next dev`)
- [ ] Console sem violações de CSP em páginas principais (Flight hidrata; `/theme-boot.js` + `/theme-vars.css`; `experimental.inlineCss` **desligado**)
- [ ] Produção: CSS via `<link>` `/_next` + `style-src-elem` com nonce; `style-src-attr` permite atributos (next/image)
- [ ] Smoke: `npm run test:e2e` — honeypot `company_website` com `opacity: 0` (prova que o Tailwind chegou ao browser)
- [ ] `/api/draft` sem secret → 401 ou 500 (nunca preview aberto)
- [ ] `/api/draft?secret=wrong` → 401 quando secret configurado
- [ ] `/api/draft?secret=…&redirect=https://evil.com` → 422
- [ ] Formulário de contacto (Page CMS + bloco `contact_form_section`): honeypot `company_website` preenchido → sucesso genérico, sem leak
- [ ] Links externos do CMS com `javascript:` não renderizam (`isSafeExternalHref`)
- [ ] Tokens Dato **não** aparecem no bundle do browser (DevTools → Sources)
- [ ] `.env` fora do git; produção com secrets no painel do host
- [ ] Webhook Dato → `POST /api/revalidate` (200 com secret correcto; 401 sem)
- [ ] Webhook Dato `product_page` → `POST /api/webhooks/datocms/product-page` (401 sem secret; 200 skip se não for o modelo; 500 se faltarem `SHOPIFY_CLIENT_ID` / `SHOPIFY_API_SECRET_KEY` / `SHOPIFY_STORE_DOMAIN`)
- [ ] Webhook Dato `collection_page` → `POST /api/webhooks/datocms/collection-page` (mesmo contrato)
- [ ] Webhook Shopify → `POST /api/webhooks/shopify` (500 se faltar env; 401 HMAC inválido; 200 com HMAC + `products/update`, `collections/update` ou `inventory_levels/update`)
- [ ] Rate limit partilhado: `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (ou `KV_REST_API_*` da integração Vercel → Storage → Upstash Redis) definidos em produção como Sensitive. Sem eles o limite é por instância serverless. As chaves no Redis são `rl:<sha256>`, sem IP em claro.

## Limitações

- `npm audit` não cobre SAST nem lógica de negócio (rate limit, abuse de Server Actions).
- O gate (`security:audit`) usa `--omit=dev`: não vigia devDependencies. Rever com `security:audit:all` antes de releases.
- HSTS em localhost não implica TLS real — validar SSL no deploy.
- O admin de produção é `https://boilerplate-dato.admin.datocms.com` (site `201057`). Em Production, `DATOCMS_ADMIN_FRAME_ANCESTOR` deve ter esse valor, sem barra no fim. O fallback do código é o mesmo host.
- Não submeter o domínio à lista de preload do HSTS enquanto algum subdomínio não for HTTPS para sempre. O header já inclui `preload`; retirar o domínio da lista depois exige espera.
- `/api/preview-links` usa CORS **só** para origens Dato (`resolveDatoCorsOrigin` / admin + `plugins-cdn.datocms.com`) — **não** `Access-Control-Allow-Origin: *`. Não abrir APIs novas com `*`.
