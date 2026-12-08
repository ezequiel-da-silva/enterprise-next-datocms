# DatoCMS — next-dato

Web Previews / Content Link: [SECURITY.md](./SECURITY.md). Cache tags nos fetches: [`.cursor/rules/datocms-next.mdc`](../.cursor/rules/datocms-next.mdc).

## Onde corre cada coisa

Há **três** superfícies. Não partilham autenticação.

| Superfície | Para quê | Auth |
|------------|----------|------|
| **Next.js** (local, Vercel, CI) | Páginas, GraphQL CDA, draft | Variáveis no `.env` / Vercel / GitHub Secrets — tokens **CDA** (e CMA só para user reviews) |
| **CLI + Agent Skills** | Schema, migrations, `schema:inspect`, CMA no terminal | OAuth (`npx datocms login`) + [`datocms.config.json`](../datocms.config.json) no Git. **Não** usa os tokens CDA. |
| **MCP** (opcional, Cursor) | Chat remoto sem terminal | OAuth no browser (`https://mcp.datocms.com`). Sem tokens no JSON. |

O `datocms.config.json` **não** substitui o `.env` e **não** é lido pela Vercel. Sem `DATOCMS_API_TOKEN` (CDA) no deploy, o site não busca conteúdo.

**Não** coloques um token CMA em `DATOCMS_API_TOKEN`: neste repo esse nome é o CDA publicado. A CLI, depois de `login` + `link`, resolve o token via OAuth e ignora o CDA do `.env`.

### Vercel — nada de novo por causa da CLI

Não é preciso variável extra na Vercel para Skills/CLI. Mantém (Production e Preview) o que o Next já usa:

| Variável | Tipo |
|----------|------|
| `DATOCMS_API_TOKEN` | CDA publicado |
| `DATOCMS_DRAFT_CDA_TOKEN` | CDA com rascunhos (Draft Mode) |
| `DATOCMS_USER_REVIEWS_CDA_TOKEN` | CMA (`user_review` + `product_page` / `collection_page` / webhook Shopify) |
| `DATOCMS_PREVIEW_SECRET` | Web Previews / `/api/draft` |
| `DATOCMS_REVALIDATE_SECRET` | `POST /api/revalidate` e webhooks Dato `product-page` / `collection-page` |
| `NEXT_PUBLIC_SITE_URL` | URL canónica do deploy |
| `NEXT_PUBLIC_DATOCMS_BASE_EDITING_URL` | `https://boilerplate-dato.admin.datocms.com` |
| `DATOCMS_ADMIN_FRAME_ANCESTOR` | Opcional, mesmo host do admin |
| `DATOCMS_ENVIRONMENT` | CDA + CMA Shopify; default `main`. Catálogo neste ciclo: `develop` até o promote. |

Shopify (`SHOPIFY_*`): [SHOPIFY.md](./SHOPIFY.md) — também privadas na Vercel.

Lista completa: [`.env.example`](../.env.example). Secrets de CI: [SECURITY.md](./SECURITY.md).

## CLI — passo a passo (quem clona o repo)

Pré-requisito: acesso ao projeto Dato **Boilerplate DATO** (`siteId` `201057`, admin `https://boilerplate-dato.admin.datocms.com`). Conta pessoal, sem `organization-id`.

```bash
cp .env.example .env   # preencher tokens CDA — o site (e `codegen:schema` após mudar o modelo)
npm install

npx datocms login       # uma vez por máquina; abre o browser (OAuth)
npx datocms whoami      # confirma email / nome
```

Credenciais OAuth ficam em `~/.config/datocms/credentials.json` (fora do Git).

Se o repo **já** tem [`datocms.config.json`](../datocms.config.json) com `"siteId": "201057"`, o `link` já foi feito. Basta o `login`. Verifica:

```bash
npx datocms environments:list
```

Esperado: `main` (primary) e `develop`.

Se o config **não** existir (fork novo, `unlink`, outro projeto):

```bash
npx datocms projects:list --json
# Confirma o alvo com a equipa, depois:
npx datocms link --site-id=201057
```

Não corras `link` contra outro `siteId` sem acordo — o ficheiro no Git é a fonte de verdade para este boilerplate.

### Profile `staging` (segunda conta Dato)

Quota CDA é **por conta**. O sandbox `develop` no projecto `201057` **não** isola o Free de produção.

| Profile | Projecto | `siteId` | Admin |
|---------|----------|----------|--------|
| `default` | Boilerplate DATO (produção) | `201057` | `https://boilerplate-dato.admin.datocms.com` |
| `staging` | Boilerplate DATO - Staging | `236271` | `https://boilerplate-dato-staging-9776.admin.datocms.com` |

```bash
npx datocms login   # conta que vê o Staging
npx datocms link --profile=staging --site-id=236271
```

As migrations deste repo são **incrementais** sobre o boilerplate **já evoluído** neste repo. **Não** corras `migrations:run` num projecto Staging vazio (`image_block` 404). Um projecto criado a partir do **template oficial Dato** também não chega: o `image_block` do starter só tem um campo (`image`) e faltam `asset` / `asset_desktop`, `cta_banner`, `card`, `global_setting`, Shopify, etc.

Bootstrap correcto: no admin de **produção**, duplicar o projecto (Dato mantém IDs de modelos/campos) e usar essa cópia como Staging — ou convidar a conta Staging como collaborator na cópia.

Se a conta de produção estiver **suspensa por cota** (`Cannot duplicate a blocked site!`), a duplicação no dashboard **não** tem plugin nem CLI equivalente: o Free desliga admin, CDA **e** CMA até ao dia 1 do mês seguinte (ou até upgrade pago). Plugins Dato correm *dentro* de um projecto e não leem um site bloqueado. `environments:fork` no projecto suspenso também falha. Recriar o schema no Staging à mão / via CMA gera **novos IDs** e não substitui a duplicação.

Desbloqueio (duplicação com IDs iguais): upgrade temporário na conta de produção → Duplicate (só models/fields) → transferir/convidar Staging — ou esperar o reset da cota. Support (`support@datocms.com`) pode desbloquear a duplicação pontual.

**Sem duplicar** (cota isolada na conta nova): recrear o schema actual no `236271` com as mesmas **api keys** GraphQL (IDs CMA novos). Não uses `migrations:run` no Staging vazio.

```bash
npx datocms login   # conta que vê o projecto 236271
npx datocms link --profile=staging --site-id=236271
npx datocms cma:script scripts/bootstrap-staging-schema.ts --profile=staging
```

O script recusa `siteId` `201057`. Marca as migrations já no repo como aplicadas em `schema_migration`. Conteúdo (páginas/posts) não é copiado.

Tokens: Vercel **Production** continua com CDA de `201057`. Preview + `.env` local: CDA **publicado** e **draft** do Staging (`236271`), nunca CMA no `DATOCMS_API_TOKEN`.

### Fluxo de migrations (Staging → Produção)

Os dois projectos não sincronizam entre si: um campo criado num deles só existe lá. Toda a mudança de schema é um ficheiro em `migrations/` (partilhado pelos profiles); cada projecto regista o que já correu em `schema_migration`. Não criar campos à mão no admin — a produção nunca os recebe.

```bash
npm run dato:migration:new -- adicionarCampoX   # cria migrations/<timestamp>_adicionarCampoX.ts
npm run dato:migrate:staging:dry                # opcional: simula
npm run dato:migrate:staging                    # aplica no primary do Staging (--in-place --allow-primary)
npm run codegen:from-dato                       # .env com tokens do Staging
npm run dato:migrations:status                  # 0 pendentes no Staging
```

Staging duplicado só com models/fields chega sem registos em `schema_migration` (todas aparecem pendentes, embora o schema já esteja aplicado). Uma vez, depois de confirmar o schema com `schema:inspect`: `npm run dato:migrations:baseline` — regista os ficheiros sem os correr e recusa o site `201057`.

Commit conjunto: migration + `src/infra/datocms/generated/**` + código que usa o campo. O **pre-push** corre `dato:migrations:status` quando o push altera `migrations/` e bloqueia se houver alguma por aplicar no Staging (exige `npx datocms login`; pushes sem migrations não chamam a CLI).

Depois do merge em `main`, produção (nunca `--in-place`: a CLI faz fork do primary num sandbox e aplica lá):

```bash
npm run dato:migrations:status:prod             # o que falta em produção
npm run dato:migrate:prod:dry
npm run dato:migrate:prod                       # fork + migrations no sandbox
npm run dato:promote:prod -- <nome-do-sandbox>  # depois de conferir o sandbox
```

Atalho para os passos acima: [`scripts/dato-release-prod.mjs`](../scripts/dato-release-prod.mjs).

```bash
npm run dato:release:prod:dry                   # status + dry-run, não altera nada
npm run dato:release:prod                       # maintenance on → fork + migrations → promote → maintenance off
node scripts/dato-release-prod.mjs --skip-promote   # cria o sandbox main-post-migrations sem promover
```

Sai sem fazer nada se a produção não tiver migrations pendentes. `maintenance:off` corre sempre, mesmo quando um passo falha. Se houver editores ativos, `maintenance:on` recusa; `--force` só com acordo da equipa (o fork perde edições feitas no primary durante a release).

O fork temporário chama-se **`main-post-migrations`** (igual ao default da CLI ao forkar o primary `main`). Não uses `--destination=main`: o ambiente `main` já existe. Depois do **promote**, o primary continua **`main`** no admin e na CDA (`DATOCMS_ENVIRONMENT=main`), alinhado ao Staging. Override opcional: `DATOCMS_RELEASE_DESTINATION`.

Se o fork falhar com **`PLAN_UPGRADE_REQUIRED`** (`limit: items`), o plano não consegue duplicar o conteúdo — usa release **in-place** (só migrations aditivas):

```bash
npm run dato:release:prod:dry -- --in-place
npm run dato:release:prod -- --in-place
```

**Não** ligues `maintenance:on` antes do in-place: com manutenção o primary fica read-only e a migration falha (`MAINTENANCE_MODE`). O fluxo fork+promote continua a usar maintenance para bloquear editores durante o fork.

GitHub: **Actions → DatoCMS schema release (produção) → Run workflow** ([`.github/workflows/dato-release.yml`](../.github/workflows/dato-release.yml)). Começa com `dry_run` ligado. Configuração única:

1. Settings → Environments → criar `datocms-production` (opcional: required reviewers para aprovar cada execução).
2. Secret `DATOCMS_PROD_CMA_TOKEN` nesse environment: token **CMA** do projecto `201057` com permissão de schema e environments. Não reutilizar `DATOCMS_API_TOKEN` (é CDA, só leitura).

**Aviso no PR** ([`dato-migrations-check.yml`](../.github/workflows/dato-migrations-check.yml)): em todo PR para `main`, compara `migrations/` com o `schema_migration` da produção e comenta quando falta alguma (e actualiza o comentário para ✅ quando já não falta). Só avisa — não bloqueia o PR nem corre o release (o merge **não** aplica schema). Não precisa de `npm ci` nem de token CMA: lê `allSchemaMigrations` pela **CDA** com `fetch` ([`dato-migrations-pending-ci.mjs`](../scripts/dato-migrations-pending-ci.mjs)). Isto serve porque o plano gratuito não permite roles personalizados (logo, nenhum token CMA só de leitura) e porque `schema_migration` não é modelo com rascunho: a CLI publica cada registo ao criá-lo. Configuração única:

1. No projecto `201057` (produção): Configuration → API tokens → criar um token **CDA só publicado** (sem acesso CMA, sem rascunhos). Pode ser um token novo só para isto; custa 1 query por PR na quota CDA.
2. Settings → Secrets and variables → Actions → **repository secret** `DATOCMS_PROD_CDA_TOKEN`. Repository, não o environment `datocms-production`: esse pode exigir aprovação e o aviso ficaria à espera dela. Não reutilizar `DATOCMS_API_TOKEN` (o da CI pode apontar para o Staging).
3. Sem o secret, PRs de fork e Dependabot, o check termina com um `notice` e não comenta.

O comentário é uma checklist fixa, na ordem do release: pré-requisitos (login, ninguém no admin), dry-run, release, seed e conteúdo, e só então o merge. O passo de seed remete ao **cabeçalho de cada migration pendente**, por isso toda migration que precise de seed ou de registos criados à mão tem de o dizer no comentário do topo do ficheiro (comando exacto ou o que criar no admin). Ex.: [`1790700000_uiStringsSingleton.ts`](../migrations/1790700000_uiStringsSingleton.ts), [`1790800000_marketPolicy.ts`](../migrations/1790800000_marketPolicy.ts). Se a CDA não devolver nenhuma migration (token de outro projecto, ou o modelo sem registos publicados), termina com um `warning` em vez de acusar tudo como pendente. Um token do Staging não é detectável por esta via: o aviso reportaria o Staging, por isso o secret tem de ser o da produção.

Depois do promote, o primary antigo fica como sandbox no Dato. Apaga-o quando já não precisares de rollback (o Free tem poucos sandboxes).

- **Ordem de deploy:** a migration tem de estar promovida em produção antes (ou junto) do deploy de `main`; senão as queries novas quebram.
- **Login:** o OAuth da CLI vale para uma conta de cada vez. Usar uma conta com acesso aos dois projectos (convite como collaborator).
- **Só schema:** registos (páginas, posts) e uploads não migram.

`--allow-primary` só no Staging (cópia sem editores de produção). Nunca no `main` de produção.

Úteis a seguir:

```bash
npx datocms schema:inspect
npx datocms environments:list
```

Schema GraphQL do Next: `npm run codegen` lê [`src/infra/datocms/generated/schema.graphql`](../src/infra/datocms/generated/schema.graphql) (sem CDA). Depois de alterar o modelo Dato: `npm run codegen:from-dato` (dump CDA com `DATOCMS_API_TOKEN` + `DATOCMS_ENVIRONMENT` do `.env`). Se a introspecção CDA estiver indisponível (quota), `node scripts/schema-types-to-sdl.mjs && npm run codegen` gera um SDL de recurso a partir dos tipos já commitados — substitui com o dump live assim que o CDA voltar.

### Agent Skills oficiais

Já estão em [`.agents/skills/`](../.agents/skills/) (pacote `datocms/agent-skills`). Actualizar:

```bash
npx skills update
```

Instalação de raiz (Cursor):

```bash
npx skills add datocms/agent-skills --agent cursor --skill '*' -y --copy
```

No código deste repo, as convenções em [AGENTS.md](../AGENTS.md) e `.cursor/skills/` (ex.: `add-datocms-block`) prevalecem sobre receitas genéricas Next da Dato.

### CI / sem browser

Só aí um token **CMA** (`can_access_cma`) faz sentido — secret à parte, **nunca** no lugar do CDA. Desenvolvimento local: OAuth.

## Imagens (blocos especializados + `image_block`)

No sandbox **develop**, slots de hero/card/banner usam blocos **próprios** (migrations `1789135631_specializedImageBlocksHeroCardBanner.ts` e `1789138255_cardBannerDualMobileDesktopAssets.ts`). O Dato não aceita um enum “16:9 **ou** 4:3”: usa-se intervalo `min_*`–`max_*` em `image_aspect_ratio`, mais hints no admin. Caption = `required_alt_title.title` (não há campo caption irmão). Extensões: `jpg, jpeg, png, webp, avif` (sem gif).

| Bloco | Campos | Aspect ratio | Dimensões |
|-------|--------|--------------|-----------|
| `hero_image_block` | `asset_desktop` (16:9), `asset_mobile` (4:5–1:1) | desktop `eq` 16:9; mobile min 4:5, max 1:1 | D 1280–3840×720–2160; M 750–1080×750–1350 |
| `card_image_block` | `asset_mobile` + `asset_desktop` | min 4:3, max 16:9 (ambos) | M 600–1080×338–810; D 960–1920×540–1440 |
| `banner_image_block` | `asset_mobile` + `asset_desktop` | min 21:9, max 3:1 (ambos) | M 750–1440×250–617; D 1440–3840×480–1646 |
| `image_block` | `asset` + `asset_desktop` | (validators largos do bloco genérico) | logos, avatar, 404, Structured Text |

Allowlists no develop: `hero_section` (`image_hero`, `image_overlay`) → hero; `card` / `tab_item` / `step_card` / `post.cover_image` → card; `cta_banner.image_banner` → banner. Records antigos `ImageBlockRecord` **deixam de aparecer** nesses slots até o editor os substituir.

O Next mapeia `asset_mobile` → `mobile` e `asset_desktop` → `desktop` em `DatoResponsivePicture` nos três blocos. `image_block` residual continua com `asset` (mobile) + `asset_desktop`.

## Text section (`text_section`)

Organismo do Modular Content `content_page` da Page (sandbox **develop**, migrations `1789152029_textSectionHeaderAndStructuredTextBody.ts`, `1789152399_textSectionHeaderAsRichTextEqOne.ts` e `1789161639_optionalTextSectionHeaderToggle.ts`). Não é um “bloco parágrafo”: o corpo é **Structured Text**.

| Campo | Tipo | Notas |
|-------|------|--------|
| `has_text_header` | Boolean | Mostra/oculta no admin e no frontend o cabeçalho da secção |
| `text_header_section` | Modular Content, 0–1× `text_header` | Título h2, descrição e section ID. Igual às outras secções (`[TextHeaderRecord!]!` no CDA — a union GraphQL exige o mesmo tipo do campo em todos os organismos) |
| `body` | Structured Text | Nós nativos (listas, citação, código, headings **h3–h4**, links). Blocos: `image_block`, `image_gallery_block`, `video_block`. Links a `page`. |

O `h1` continua no hero; quando `has_text_header` está ativo, o `h2` vem do `text_header`. O toggle desativado também ignora conteúdo residual no frontend. O stub vazio no **main** não foi preenchido (não promover).

Inspect: `npx datocms schema:inspect text_section --environment=develop --include-validators`.

Inspect: `npx datocms schema:inspect hero_image_block --environment=develop --include-validators`.

- Schema (CLI): `npx datocms migrations:run --source=develop --in-place` — **não** promove para `main`.
- Conteúdo no Next: `DATOCMS_ENVIRONMENT=develop` no `.env` (CDA). O token CDA tem de ter acesso ao sandbox `develop`.
- GraphQL: após o schema no ambiente do `.env`, `npm run codegen:from-dato` e commit de `src/infra/datocms/generated/**` (SDL + tipos). `npm run codegen` sozinho basta quando só mudam queries. Não editar `generated/` à mão.
- CI (`codegen:check`) é **offline** (SDL versionado). Promove o schema Dato para `main` no mesmo ciclo das queries novas — tipos verdes não impedem erro CDA em produção se o campo ainda não existir no primary.

## Página do blog

O índice do blog é uma `Page` normal: Hero, SEO, título, `content_page` e slug vêm do
registo selecionado em **Global setting → Blog page**. Para listar artigos, adicione
`Content listing section` ao conteúdo dessa Page e escolha **Blog listing configuration**.

- A slug localizada da Page controla apenas o índice (por exemplo, `/pt/noticias`).
- Artigos, categorias e autores mantêm os URLs estáveis em `/{locale}/blog/*`.
- Breadcrumbs e o botão do 404 apontam para a Page configurada.
- Enquanto a migration ainda não tiver sido aplicada ou o campo estiver vazio, o
  fallback continua a ser `/{locale}/blog`.
- Depois de mudar a slug, mantenha um `Redirect` da URL antiga para a nova.

## Página de contacto

A página de contacto é uma `Page` normal: título, Hero, SEO, slug e `content_page` vêm do
registo em **Global setting → Contact page**. Inclua o bloco **Contact form section**.

O formulário (nome, e-mail, mensagem, honeypot, rate limit, webhook) continua no Next
([`ContactForm`](../src/components/patterns/contact-form.tsx) + [`submitContact`](../src/app/actions/contact.ts)). O CMS só define cabeçalho, intro, mensagem de sucesso e nota de privacidade.

Slugs locais de exemplo: `contact` (en), `contato` (pt), `contacto` (es). `/contato` (sem locale) redirecciona para a Page do locale por omissão.

- Enquanto a migration não existir ou o campo estiver vazio, o fallback é `/{locale}/contato`.
- JSON-LD usa `@type: ContactPage` quando o id da Page coincide com `contact_page`.
- Não promover este schema de `develop` para `main` até o front estar pronto no primary.

## Página de busca

A página de busca é uma `Page` normal: título, Hero, SEO, slug e `content_page` vêm do
registo em **Global setting → Search page**. Inclua o bloco **Search section**.

O widget (formulário GET `?q=`) e a query GraphQL `SEARCH_SITE` continuam no Next
([`SearchForm`](../src/components/patterns/search-form.tsx) + [`searchSite`](../src/infra/datocms/search.ts)). O CMS só define cabeçalho, intro, placeholder, rótulo do botão e copy de vazio / sem resultados.

Slugs locais de exemplo: `search` (en), `busca` (pt), `busqueda` (es). `/busca` (sem locale) redirecciona para a Page do locale por omissão, preservando `?q=`.

- Enquanto a migration não existir ou o campo estiver vazio, o fallback é `/{locale}/busca`.
- Sem query: metadata e SEO da Page (indexável, salvo o editor marcar `noIndex`).
- Com `?q=`: `noIndex` + canonical com a query; JSON-LD `@type: SearchResultsPage`.
- O `SearchAction` do layout aponta para o slug localizado da Page configurada.
- Não promover este schema de `develop` para `main` até o front estar pronto no primary.

## Busca no header

Em **Navigation → 🧭 Header**:

- `show_header_search`: mostra/oculta o campo de busca no chrome (desktop) e no drawer móvel;
- `header_search_placeholder`: placeholder localizado (desktop + drawer);
- `header_search_submit_label`: rótulo localizado do botão submit (ícone lupa).

No desktop o input fica sempre visível no header; o preview em tempo real abre ao focar/digitar (⌘K / Ctrl K). No móvel a busca vive no drawer. O formulário usa GET `?q=` e aponta para a Search Page configurada em Global setting. Em páginas com Hero, o chrome sticky não reserva altura no fluxo: a hero passa por baixo do header translúcido, com uma área segura para que título e ações não fiquem encobertos.

A11y: o `input type="search"` **não** usa `aria-expanded` (proibido em searchbox / axe). Com o preview aberto, liga `aria-controls` e `aria-autocomplete="list"` (`header-search-form.tsx`).

## Páginas legais (`legal_page`)

Modelo de colecção (não singleton): privacy, terms, refund, etc. **Não** é uma `Page` de landing — o corpo é Structured Text sem blocos de secção.

URL: `/{locale}/{slug}`. O slug **não é localizado** (o mesmo segmento em en / pt / es); título e conteúdo sim.

No Dato: **Navigation → Legal links** com paths tipo `/privacy-policy` (o Next acrescenta o locale). Não é preciso um pointer em Global setting.

SEO: o mesmo fieldset **🚀 SEO settings** de Page / Post / Author / Category — `seo_settings_social` (título, descrição, imagem, noIndex, Twitter card) e `seo_analysis` (plugin SEO/Readability no admin). O Next só lê `seo_settings_social` + `_seoMetaTags`. Se o corpo já tiver um heading nível 1, o título do registo não se repete como `<h1>`.

A query `LEGAL_PAGE_BY_SLUG` é independente de `PAGE_BY_SLUG`: em ambientes sem o modelo, a busca e o sitemap ignoram legais; páginas CMS continuam a funcionar.

Não promover este schema de `develop` para `main` até o front estar pronto no primary.

## Textos de interface (`ui_string`)

Singleton **🔤 UI strings** com campos **localizados** agrupados por fieldset. Todos são opcionais: **campo vazio = texto padrão do código** em `src/lib/i18n/*-copy.ts`.

| Fieldset (típico) | Exemplos de uso |
|-------------------|-----------------|
| Cookies | Banner de consentimento + link no rodapé |
| 🛒 Cart | Drawer, free-shipping meter, recently viewed |
| Checkout & trust | `pdp_checkout_trust`, `pdp_payment_hint` (sem inventar taxas) |
| 🌐 Global chrome | Announcement strip + rodapé |
| 🏂 PDP | Stock/spec *labels*, size guide, low-stock template |
| Account / Empty states / Catalog filters | Conta, empties, facetas |

Reorganizar fieldsets (staging/prod): [`scripts/setup-ui-string-fieldsets.ts`](../scripts/setup-ui-string-fieldsets.ts).

- Campos tipados, não chave/valor: o mapa [`ui-strings-fields.ts`](../src/lib/i18n/ui-strings-fields.ts) liga cada chave ao campo CDA; o teste falha se migrations de `ui_string` divergirem.
- Placeholders: `{count}` (carrinho / low stock), `{name}` (saudação), `{current}`/`{total}` (paginação), `{order}` (confirmação).
- A query ([`ui-strings-query.ts`](../src/infra/datocms/ui-strings-query.ts)) **não usa `fallbackLocales`**: campo vazio em `pt_BR` cai no texto PT do código, não no EN.
- Resolve em `app/` / layout (`get-ui-strings.ts`, React `cache()`) e passa props serializáveis — **não** chamar `get-*` desde `components/`.
- Fica de fora: `error.tsx` / `global-error.tsx`, flags lidas pelo CSP, etc.
- Texto sem Content Link stega quando vai para `aria-label` / actions (`stripStega` / `readCdaStringForLogic`).

Seed (só campos vazios):

```bash
npx datocms cma:script scripts/seed-ui-strings.ts --profile=staging
npx datocms cma:script scripts/seed-ui-strings.ts --profile=default
```

Alterar materialmente o texto legal do banner não reabre o consentimento já dado: isso exigiria subir a versão (`v1`) do cookie `nd-consent`.

## Política de mercado (`market_policy`)

Coleção **🚚 Market policy**: um registo por país (**US**, **BR**, **ES**, os mercados Shopify de `shopifyCountryFromLocale`). Alimenta `Offer.shippingDetails` e `Offer.hasMerchantReturnPolicy` no JSON-LD do PDP e **substitui** as antigas variáveis `SEO_SHIPPING_*` / `SEO_RETURN_*`.

| Campo | Notas |
|-------|-------|
| `country` | obrigatório e único |
| `shipping_rate` | na moeda da oferta do mercado; `0` = frete grátis |
| `free_shipping_threshold` | subtotal que libera frete grátis (meter do carrinho + estimativa CEP) |
| `handling_days_min/max`, `transit_days_min/max` | dias; `max` vazio = igual ao mínimo |
| `return_days` | 1–365 |
| `return_fees` | `free` (loja paga) ou `customer` (cliente paga) |
| `installment_count` / `installment_multiplier` | hint editorial de parcelas no PDP **pt** (2–12; fator ≥1). Script: `setup-market-policy-installments.ts`. Indicativo — taxas reais no checkout Shopify. |
| `pix_discount_percent` | hint opcional “X% OFF no Pix” no PDP **pt** (1–20). Vazio = sem linha. Script: `setup-market-policy-pix.ts`. Não inventar % — alinhar ao Shopify. |

**Alinhamento obrigatório com copy humana:** páginas `shipping-returns` / `refund-policy` (e FAQs geradas por setup) devem espelhar os mesmos números que `market_policy` — tipicamente US **$9.90**, BR **frete grátis**, ES **5 €**, **30 dias** de devolução, frete reverso **grátis** quando `return_fees=free`. O Google e o cliente comparam JSON-LD PDP com o texto publicado; divergência = risco Merchant + confiança (Peak-End).

As páginas CMS `shipping-returns` / `envios-e-devolucoes` / `envios-y-devoluciones` renderizam ainda uma **tabela HTML por mercado** (frete, preparação, entrega, devolução) gerada por `buildMarketPolicyTableRows` a partir de `market_policy` (src/lib/seo/market-policy-table.ts). Campos vazios/ inválidos aparecem como `—`; nenhum valor é inventado.

- **Os valores têm de bater com o checkout e as políticas da Shopify**.
- Campo vazio ou inválido omite só o bloco afetado (envio exige taxa + os dois prazos; devolução exige prazo + quem paga). Sem registo para o país, nenhum dos dois blocos é publicado.
- Só conteúdo **publicado** é lido (draft mode: publique para valer). Webhook invalida `datocms:market-policy`; senão ISR 300s.
- **Antes de apagar `SEO_*` da Vercel**: migration em produção + 3 registos publicados.

## Scripts CMA replayáveis (`scripts/`)

Correr com `npx datocms cma:script <ficheiro> --profile=staging|default`. Idempotentes; flags de força só reescrevem quando pedidas.

| Script | Notas / env |
|--------|-------------|
| `setup-market-policy-installments.ts` | Campos `installment_count` / `installment_multiplier` em `market_policy` (hint PDP pt) |
| `setup-market-policy-pix.ts` | Campo `pix_discount_percent` em `market_policy` (hint Pix PDP pt; valor vazio por defeito) |
| `setup-navigation-mega-menu.ts` | Blocos mega-menu + allowlist em `navigation::menu_links` |
| `seed-navigation-mega-menu-content.ts` | Conteúdo mega Loja (Nível / Terreno / Coleções + campaign); remove Loja plana; `MEGA_MENU_FORCE=1` |
| `setup-ui-string-fieldsets.ts` | Consolida fieldsets Cart / Checkout / Global chrome / PDP |
| `setup-product-page-publish-gates.ts` | Fieldset Snowboard specs + `required` global em profile/flex/terrain/rider_level/size_chart (também non-board; relaxar se o catálogo de acessórios crescer) |
| `setup-product-qa.ts` | Seed `product_question` ligado a `product_page` (pares Q&A → FAQPage no PDP); `PRODUCT_QA_SEED=1` lista publicados; `PRODUCT_QA_FORCE=1` reescreve o primeiro incompleto |
| `setup-home-landing.ts` | Home CMS + blocos (novos listings já em manual + whitelist) |
| `curate-home-featured.ts` | Home Featured boards → `fetch_mode: manual` + pranchas publicadas (limit 4); idempotente |
| `clean-footer-search.ts` | Remove Search/Busca/Búsqueda de `navigation.footer_menu` (lupa no header); idempotente |
| `setup-shopify-store-page.ts` | Índice shop / products |
| `setup-shopify-collections-page.ts` | Índice collections; `COLLECTIONS_PAGE_FORCE=1` sobrescreve pointer em `global_setting` |
| `setup-shipping-returns-faq-page.ts` | FAQ frete/devolução a partir de `market_policy`; `SHIPPING_FAQ_FORCE=1` |
| `setup-best-of-landing.ts` | Landing Best of / Destaques / Destacados; atualiza rótulo de nav; `BEST_OF_FORCE=1` rebuild hero/grids |
| `update-refund-policy-page.ts` | Alinha legal refund; `REFUND_POLICY_FORCE=1` |
| `setup-snowboard-specs-model.ts` | Garante campos técnicos no `product_page`; `SNOWBOARD_SPECS_SEED=1` preenche boards demo (hydrogen, liquid, complete, multi-managed, videographer) |
| `seed-ui-strings.ts` | Preenche só campos vazios de `ui_string` |
| `bootstrap-staging-schema.ts` | Bootstrap sandbox (staging) |
| `audit-product-aeo.ts` | **Somente leitura (CDA)** — auditoria editorial AEO/GEO das PDPs publicadas. `npm run dato:audit:aeo` (`--strict`, `--json`). Precisa de `DATOCMS_API_TOKEN`; não altera registos nem schema |
| `backfill-product-aeo.ts` | CMA idempotente — preenche gaps AEO; `BACKFILL_APPLY=1` + `--profile` alinhado ao CDA. Non-board: stubs de publish-gate (ver secção AEO) |

### Editorial AEO / GEO audit

Checklist operacional (alinha a [QUALITY-GATES.md](./QUALITY-GATES.md) §5): descrição citável (≥40 chars por locale), pares FAQ (`product_question`), SEO title/description, `base_image.alt` — **todos** os SKUs. Specs snowboard + `size_chart` parseável só para perfil **board** (`classifyAeoProductKind` em `src/lib/datocms/aeo-product-audit.ts`: sinais `snowboard`/`prancha` no handle/título; overrides em `AEO_NON_BOARD_HANDLES` / `AEO_NON_BOARD_HANDLE_RE` para gift-card, ski-wax, etc.). Sem `productType` no Dato — estende esses sets quando surgir um acessório novo.

```bash
npm run dato:audit:aeo
npm run dato:audit:aeo -- --strict
npm run dato:audit:aeo -- --json
```

Backfill editorial gaps (CMA, idempotent — só campos que falham a auditoria):

```bash
# Dry-run (default). O CLI `datocms` não encaminha `--apply`; use BACKFILL_APPLY=1.
npm run dato:backfill:product-aeo
# Local `.env` CDA → Staging (236271): alinhar o profile CMA ao token do audit
BACKFILL_APPLY=1 npx datocms cma:script scripts/backfill-product-aeo.ts --profile=staging --environment=main
# Produção (201057):
BACKFILL_APPLY=1 npx datocms cma:script scripts/backfill-product-aeo.ts --profile=default --environment=main
```

Lógica pura: `src/lib/datocms/aeo-product-backfill.ts`. Em **non-board** (gift-card, ski-wax, …) o backfill também escreve stubs `AEO_NON_BOARD_PUBLISH_GATE_SPECS` (`profile`/`flex`/`terrain`/`rider_level`/`size_chart`) quando há outros fills — o schema exige esses campos em **todo** `product_page` (ver abaixo); sem eles o publish devolve `INVALID_DRAFT` e a CDA não vê descrição/SEO/FAQ. A auditoria AEO **ignora** esses campos em non-board.

Migrations de schema continuam em `migrations/` + `npm run dato:migrate:staging` / `dato:migrate:prod` — ver secções CLI acima.

## Revalidação on-demand

Os fetches publicados usam `next.tags` (`datocms:page`, `page:en:page-two`, `datocms:navigation`, …) e ISR de 300s. Sem webhook, uma publicação no Dato só aparece no site depois desse intervalo (ou de um redeploy).

### Quota CDA (plano Free)

Cada POST a `graphql.datocms.com` conta para o tecto mensal, **mesmo com cache do Dato**. Para não esgotar 100k calls:

- O **proxy** aplica CSP em todos os paths, mas **não** chama `getRedirects()` em `/api`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, `llms.txt` nem icons.
- O layout faz **uma** query de chrome (`GET_LAYOUT_CHROME`: navigation + `_site`), **uma** de `global_setting` (404 + páginas índice) e **uma** de `ui_string` (por locale, ISR 300s). O PDP acrescenta **uma** de `market_policy` (partilhada por todos os mercados). React `cache()` junta `getNavigation` / `getSiteSeo` e `getSearchPage` / `getContactPage` / `getBlogIndexPage` no mesmo request.
- **Não** misturar `PAGE_BY_SLUG` no layout: a query é enorme, as tags de revalidate são por slug, e rotas sem página CMS (PDP, 404, posts) não têm `$slug`.
- Em `next dev`, chrome/settings/redirects usam ISR de 60s. Páginas/posts por slug continuam `no-store` para não cachear `page: null` após um publish. Draft/Preview continua `no-store` + Content Link (`contentLink: v1` só com `draftMode`).
- `unstable_cache` no **proxy** ([`src/proxy.ts`](../src/proxy.ts); Next 16 — não há `middleware.ts`) **não** é usado: o Data Cache do `fetch` + `revalidateTag("datocms:redirects")` já cobre produção; memória no isolate da Vercel não é invalidada pelo webhook.
- `npm run codegen` / `codegen:check` / pre-push **não** chamam a CDA: usam o SDL em `generated/schema.graphql`. Só `npm run codegen:schema` (ou `codegen:from-dato`) introspecta, após mudar o modelo. O dump não envia `X-Exclude-Invalid` porque o cliente do app também não: com strict mode o Dato estreita os tipos (`AltTitleFileField`, `width`/`height` não-nulos) e os tipos gerados deixariam de descrever o que o runtime recebe. Não mockar Lighthouse: os scores de a11y/SEO/ATF precisam do HTML verdadeiro.

Rota: [`POST /api/revalidate`](../src/app/api/revalidate/route.ts).

| | |
|--|--|
| URL | `https://<domínio>/api/revalidate` |
| Auth | Header `Authorization: Bearer <DATOCMS_REVALIDATE_SECRET>` apenas. `?token=` é ignorado (o segredo iria para logs de acesso e `Referer`). |
| Secret | Variável **Secret** na Vercel: `DATOCMS_REVALIDATE_SECRET` (não reutilizar o preview secret) |

Não é preciso Turso/Postgres: este repo não passa as tags opacas da CDA ao `fetch` (limite de 64 no Next). O webhook mapeia o payload Dato para as **mesmas** strings dos `get-*.ts`.

### Criar o webhook no Dato

1. **Settings → Webhooks → Create a new webhook**.
2. **URL:** `https://enterprise-next-datocms.vercel.app/api/revalidate`
3. **HTTP headers:** `Authorization` = `Bearer ` + o valor de `DATOCMS_REVALIDATE_SECRET` (espaço depois de Bearer).
4. **Triggers** (um webhook chega):
   - **Record:** `create`, `update`, `delete`, `publish`, `unpublish` (itens).
   - Opcional: **CDA Cache Tags → Invalidate** — o handler trata `entity.attributes.tags` e revalida as famílias completas (`datocms:page`, nav, sitemap, …).
5. Guardar e **Send a ping** / publicar um record. A resposta deve ser `{ "revalidated": true, "tags": [...] }` (200). Sem secret na Vercel → 500; token errado → 401.

Título Dato → Shopify: webhooks `…/api/webhooks/datocms/product-page` e `…/collection-page`, o mesmo Bearer, triggers **update** + **publish**. Playbook: [SHOPIFY.md](./SHOPIFY.md) § 4b.

Local: `http://localhost:3000/api/revalidate` + túnel (ngrok) se quiseres testar o Dato contra o teu `next dev`.

### Vercel

`DATOCMS_REVALIDATE_SECRET` em Production e Preview, Type **Secret**. Depois de gravar, o webhook do Dato tem de usar **exactamente** o mesmo valor.

### Eventos e tags

| Payload Dato | Tags Next |
|--------------|-----------|
| `item` modelo `page` | `datocms:page`, `page:{locale}:{slug}`, sitemap, search |
| `post` / `author` / `category` | famílias `datocms:blog` + slug (`post:…`, `author-posts:{id}`, …) |
| `navigation` / `global_setting` | `datocms:navigation` / `datocms:global-settings` + por locale |
| `ui_string` | `datocms:ui-strings` + `ui-strings:{locale}` |
| `market_policy` | `datocms:market-policy` |
| `redirect` | `datocms:redirects` |
| `product_page` | `datocms:product`, `product:{handle}`, sitemap |
| `product_review` / `product_question` | `datocms:product` (mesmo purge de família PDP; handles não vêm no payload filho) |
| `collection_page` | `datocms:collection`, `collection:{handle}`, sitemap |
| CDA `tags[]` ou modelo desconhecido | [famílias coarse](../src/lib/datocms/revalidate-tags.ts) |

Se o webhook de revalidate no admin estiver **filtrado por modelo**, inclui `product_review` e `product_question` (além de `product_page`). Com triggers **Record** em todos os itens, já cobre. Confirma no admin Dato (Settings → Webhooks) — não inventes o Bearer; usa `DATOCMS_REVALIDATE_SECRET`.

O ISR de 300s permanece como rede de segurança se o webhook falhar.

## Shopify → `product_page` / `collection_page`

Passo a passo: [SHOPIFY.md](./SHOPIFY.md).

`POST /api/webhooks/shopify` faz upsert CMA de `product_page` ou `collection_page`. Coleções `frontpage` / `home-page` são ignoradas. Dato → Shopify: `productUpdate` / `collectionUpdate` + `translationsRegister`. Webhook Dato de revalidate só invalida cache.

Índices: Global settings `products_page` e `collections_page`. PDP `/{locale}/products/{handle}`; PLP `/{locale}/collections/{handle}` (produtos da Storefront).

Nas fichas `product_page` / `collection_page` o editor mexe em **copy** (`title`, `description`), **SEO**, e — só em `product_page` — na **ficha técnica snowboard** abaixo. Preço, stock, imagens de catálogo Shopify, membership da coleção e checkout ficam na Shopify; `shopify_handle` e IDs não se editam.

### Campos técnicos `product_page` (snowboard)

Schema via [`scripts/setup-snowboard-specs-model.ts`](../scripts/setup-snowboard-specs-model.ts). Publish gates: [`scripts/setup-product-page-publish-gates.ts`](../scripts/setup-product-page-publish-gates.ts) — fieldset **Snowboard specs**, `draft_saving_active`, e **`required`** em `profile` / `flex` / `terrain` / `rider_level` / `size_chart` (draft incompleto ok; publicar sem eles falha). Hint do modelo: preço/stock moram na Shopify.

**Acessórios / non-board:** a obrigatoriedade aplica-se a **qualquer** `product_page` (gift-card, ski-wax, …), não só a pranchas. Enquanto o gate for global, o backfill AEO preenche stubs mínimos para o publish chegar à CDA; o audit editorial não exige specs em non-board. Se o catálogo crescer em acessórios, preferir **relaxar o `required`** nesses campos (ou condicionar por tipo de produto no schema) em vez de continuar a inventar stubs — ex.: retirar `required` via CMA/`setup-product-page-publish-gates` e manter a validação só no fluxo editorial/board.

| api_key | Uso no front |
|---------|----------------|
| `profile` | Camber / perfil — `ProductSpecsTable` (**required** no publish) |
| `flex` | Inteiro 1–10 (+ `<meter>`) (**required**) |
| `terrain` | Terreno (**required**) |
| `rider_level` | Nível do rider (**required**) |
| `core_material` | Material do núcleo |
| `badge` | Selo comercial no `CatalogProductCard` |
| `base_image` | Hover / toggle sola (`hoverImage` após `enrichCatalogProducts`) |
| `size_chart` | JSON → `parseSizeChart` → `ProductSizeGuide` (**required**) |

Labels da ficha/guia e empty states vêm de `ui_string` (fallbacks em `pdp-copy` / outros). Seed opcional: `SNOWBOARD_SPECS_SEED=1` no script de setup.

Listagens em páginas CMS usam um único bloco **Content listing section** (`content_listing_section`):

- O pai guarda somente apresentação partilhada: cabeçalho, limite, grid/carrossel/paginação/load more.
- **Listing configuration** é um `single_block` obrigatório: escolha **Blog listing configuration** ou **Shopify listing configuration**.
- Blog possui `fetch_mode` automático/manual e `filter_display` (`all`, `selected`, `none`), além de categorias, ordenação e posts manuais.
- Shopify possui `fetch_mode` automático/manual. No automático, `collection_filter` escolhe **All published products** ou **Selected collection**; `source_collection` só aparece na segunda opção (vazio = listagem vazia). No manual, usa `selected_products`.
- As listagens automáticas Shopify só mostram produtos com `product_page` (evita PDP 404). Uma coleção sem produtos publicáveis produz estado vazio visível.
- Limite e apresentação (grid, carrossel, paginação, carregar mais) são partilhados.

O bloco **Link** (`type_content` Product / Collection) liga CTAs internos (Hero, CTA banner, tabs, feature grid, pricing, **mega-menu**) a `product_page` ou `collection_page` pelo `shopify_handle`.

### Mega-menu (`navigation`)

Schema: [`scripts/setup-navigation-mega-menu.ts`](../scripts/setup-navigation-mega-menu.ts). Conteúdo seed (Loja / Shop / Tienda com colunas **Nível · Terreno · Coleções** + campaign Best of): [`scripts/seed-navigation-mega-menu-content.ts`](../scripts/seed-navigation-mega-menu-content.ts) — `npm run dato:seed:mega-menu` (default) / `dato:seed:mega-menu:staging`. Em `menu_links` podes misturar **Nav item modular** (flyouts) e **Navigation mega menu**. O seed remove o item plano Loja/Shop/Tienda para evitar duplicar a descoberta (Hick). Filhos das categorias usam blocos **Link** (preferir Collection → `collection_page`). O footer continua só com items modulares.

No **Feature GRID**, cada CARD tem `card_source`: editorial (título/imagem/CTA no bloco) ou produto/coleção. Catálogo preenche título (Dato), imagem e href (PDP/PLP) a partir da Storefront; produto mostra preço. Sem handle ou sem Storefront o card é omitido. Isto não substitui o Content listing.

Preço e imagem dos produtos continuam na Storefront. Não há links produto↔coleção no Dato.
