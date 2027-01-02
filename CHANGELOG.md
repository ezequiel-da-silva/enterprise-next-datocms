# Changelog

## [0.74.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.73.0...next-dato-v0.74.0) (2027-01-02)


### Features

* **search:** robust product search, diacritic-insensitive highlighting, and edge caching ([7a92c10](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/7a92c105c17c8ba7a53f7359edf472b88acedfe5))
* **search:** robust product search, diacritic-insensitive highlighting, and edge caching ([0255cf1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/0255cf1001b708f5fd808b3b0fd8a7aba2440771))


### Bug Fixes

* **seo,test:** preload heavy page modules at file scope in seo tests to prevent timeout flakes ([78c05c5](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/78c05c5f6e48735a124f623340ee226d58e7bb35))
* **ui:** polish CRO cart, PDP sticky ATC, contact i18n, and checkout locale ([367db6f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/367db6f3921a71a13c760d8015843d74163ce22e))
* **ui:** use embedded Font Awesome SVG paths in DynamicFaIcon to fix Turbopack dynamic import issues ([c351bff](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/c351bff97940da3aaa133bfd98afbf671f43588f))


### Refactoring

* **search,cache:** optimize DatoCMS search with 24h ISR indexes and in-memory filtering ([0d764b8](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/0d764b8dbbdcf89dba92ffd1830df6669c8e0591))

## [0.73.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.72.1...next-dato-v0.73.0) (2026-12-15)


### Features

* **analytics,a11y:** add GA4 cross-domain linker for Shopify checkout and improve image alt handling ([9edcd81](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/9edcd814b9a124626e33e127c245b78e9b4c8c0c))
* **i18n,seo,shopify:** localize shipping estimator, handle archived/draft product SEO and sitemaps, and add route security and a11y improvements ([0d8b2e4](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/0d8b2e4dc59010bc15e8724661f15718d7ddc50e))


### Bug Fixes

* **analytics,e2e:** robust GA4 search tracking with consent stubs and hydration probes ([19154f6](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/19154f61fda8961902d48bfb11c94c397db4467c))
* **navigation:** deduplicate collection hrefs in mega menu and seed script, and hide redundant shop-all links ([89d995a](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/89d995a3ff606ea5a3c514912fc00fdc543769e5))
* **next:** PWA manifest /pt with 192/512 maskable icons ([e353001](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e353001d7ddf96e0fcb9f1e0bef21cd07d341b63))
* **next:** unify GA4 item_name from Storefront title ([924a428](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/924a428db3847e0bd42c19891376c9a77f8e5a9f))
* **seo:** absolute 404 title without duplicate robots ([daa4b44](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/daa4b442d5bcfb320f3c49bdbbf31eed2db9e7de))
* **seo:** noindex filtered CMS catalog listings ([af015fb](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/af015fb8e6cfe00c869e7c110cd8f7f74e5e60cb))


### Refactoring

* **catalog,pdp:** keep shop PLPs ISR with client filters and proxy robots headers ([abb12e3](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/abb12e357dc644ef64616389cecd6044158620b5))
* **header:** enable SSR for header nav and search components and refine search transition animations ([a126a21](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/a126a2168fe240df8d7c0cd3824d46fd4092380c))
* **seo:** remove explicit robots meta from 404 metadata and add tests for missing route metadata ([a9bd539](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/a9bd539a36f257e769716ab512d1efca58130988))

## [0.72.1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.72.0...next-dato-v0.72.1) (2026-12-14)


### Refactoring

* **header:** eager load wishlist button to prevent layout shift and flicker on reload ([3afcf85](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/3afcf8539b36fc23b38cba26d9e169ca71cbb731))
* **header:** remove visual ⌘K shortcut badge from header search form ([2625b83](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/2625b832258db797ccdc5a55339ad3ce59dcd42e))

## [0.72.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.71.2...next-dato-v0.72.0) (2026-12-14)


### Features

* **seo,footer:** add organization legal entity and support info from global settings, update JSON-LD graph, and refine metadata handling ([f008711](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/f008711fc8dedb98211b8ba3a72046a45573b4dd))

## [0.71.2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.71.1...next-dato-v0.71.2) (2026-12-12)


### Refactoring

* **analytics,seo:** add GA event queueing on consent grant, consolidate GA4 item formatting, and improve metadata fallbacks across pages ([69856e3](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/69856e32d44ae3cce00736ff3e21bb1b43eb9d28))


### Chores

* **docs:** update pull request template and AI playbook with expanded quality gates and breaking change guidelines ([16cb773](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/16cb77372d100a83e915e2ea09e14ccbcb27d65d))

## [0.71.1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.71.0...next-dato-v0.71.1) (2026-12-12)


### Bug Fixes

* **ci:** pass Shopify Storefront secrets to Lighthouse PLP smoke ([de1bc7d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/de1bc7d8070c4430321484c95cefb746d1d2770d))


### Refactoring

* **app:** streamline App Router layout structure, extract DocumentShell, and optimize code-splitting for headers and cart ([c9c9366](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/c9c936629112f3922df4569be772a99a622a53dd))
* **pdp:** defer below-fold content on product pages with Suspense, optimize analytics events, and add server-only guards ([691a4b2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/691a4b26193ea8e8e0ac4d086d748c0710474f11))


### Chores

* **deps:** resolve package.json conflict with main (keep server-only) ([4a886cf](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/4a886cf77fe20828f02ea01c5e93a7345f76aacf))

## [0.71.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.70.0...next-dato-v0.71.0) (2026-12-10)


### Features

* **catalog:** add catalog filters functionality and tests; enhance product page logic to support filterable Shopify PLPs and update related components for improved user experience ([4dcd7f8](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/4dcd7f88dda3d05782f4f636928565b23fd4179b))

## [0.70.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.69.0...next-dato-v0.70.0) (2026-12-10)


### Features

* **session:** implement session management for user account, cart, and wishlist; add loading states and enhance layout for improved user experience ([446f03b](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/446f03bfca5c2ad2399f6a99a908eb2ca1a013e4))

## [0.69.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.68.0...next-dato-v0.69.0) (2026-12-10)


### Features

* **env:** enforce public HTTPS requirement for NEXT_PUBLIC_SITE_URL in production; update validation logic and documentation in .env.example and CI workflows ([ea90319](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/ea903199a79e81e1ecb09133ca05150f913f0bd7))
* **env:** enhance environment validation and configuration; add boot environment checks and improve .env.example documentation ([a86d883](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/a86d883b6559157712854c773ad01095a503d2e3))


### Refactoring

* **security:** streamline CSP handling and remove X-Frame-Options; enhance security header checks and improve nonce management for public routes ([9e6b0c1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/9e6b0c1a939f5c74a2a442e8901523b837144e80))
* **security:** update CSP handling for public routes to allow inline scripts; enhance security checks and improve documentation for theme boot script management ([410afdd](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/410afddaad8f40c64b1703c47a5d8209100e2734))

## [0.68.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.67.1...next-dato-v0.68.0) (2026-12-08)


### Features

* **cart:** implement dynamic reward tiers for free shipping and gifts based on market policy thresholds; update gamification logic and tests ([6566887](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/6566887104831e176750620181d061bd542f9505))
* **product:** add terrain and rider level specifications to catalog product cards; implement guarantee note in PDP conversion blocks and update related components ([de8ee40](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/de8ee40c956f8c43c4a939775ac8c4a42f9bf253))
* **ui:** enhance catalog components with new FacetStockSwitch for stock filtering, improve layout and accessibility in various components ([e4d04a9](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e4d04a952edfa70014c661ef5b62d900d352d430))


### Refactoring

* **ui:** update catalog components for improved layout and accessibility; remove unnecessary props and enhance image handling ([3860a73](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/3860a73a42c62b3504036863056d3f3508e8bcd4))
* **ui:** update grid classes for recently viewed and featured sections to improve mobile responsiveness and remove visible scrollbars ([c7bda1e](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/c7bda1e2894127d79dbc6dc9957dc43816bc640f))

## [0.67.1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.67.0...next-dato-v0.67.1) (2026-12-04)


### Chores

* **deps:** bump the npm-minor-patch group with 4 updates ([ae4435c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/ae4435c38efdb3b8ff2560b5d6fcc7aaab8a9521))

## [0.67.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.66.0...next-dato-v0.67.0) (2026-12-04)


### Features

* **cms:** add review photos field and offer seed script ([0ded298](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/0ded298d55cdb14ffcf2ee39dc12d5cff24f7269))
* **core:** resolve volume pricing for a quantity ([c47e582](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/c47e582af69dca21cb54039f8915565c923d41a1))
* **datocms:** add PRODUCT_PAGE_BY_HANDLE_WITHOUT_REVIEW_MEDIA query to handle missing review media gracefully ([b4e5113](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b4e511347417acb133c30ab0ba3e44d05de75f00))
* **next:** sync offer metafields from product webhook and add volume discount script ([0fab128](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/0fab12830819bc99cb7a2f52f2e365fb75c848dd))
* **ui:** apply modern authority 60-30-10 palette ([b256952](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b2569520c451f738a24bc1156c1d127a638f163d))
* **ui:** lighten palette with royal navy and indigo ([b40a392](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b40a3926c91dc132760a5393691f7043c766f31e))
* **ui:** make buy now the primary pdp cta and sticky bar action ([fd01913](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/fd01913316dc09e345fa404bd63996d5464bdf3e))
* **ui:** merge recently viewed and related into one showcase ([080fe8c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/080fe8c3a2c1c3c1a6ab12324d680b5932c45f52))
* **ui:** upgrade PDP conversion buy box, reviews, specs and mobile layout ([4c11b28](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/4c11b28212bf7318cd03a997a548a81a353c282e))


### Refactoring

* **ui:** keep three volume cards on one mobile row ([a9bc2a7](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/a9bc2a794efbe2590e036755c3754ca3d25dd637))


### Documentation

* **ui:** document PDP conversion layout checklist ([897a669](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/897a669522a907c83e46e4b7effec94dc3676b1d))


### Chores

* **codegen:** regenerate types after product_review media ([539acc2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/539acc2ea7723bebef3c06013ed09e864f6f7d31))
* **env:** update .env.example to include optional WhatsApp B2B phone configuration ([5c3fe4a](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5c3fe4ae35caf374a2ff5ab538782486a845b82f))

## [0.66.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.65.0...next-dato-v0.66.0) (2026-12-03)


### Features

* **ui:** extend header search with popular, highlight and analytics ([5bd739e](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5bd739e8ea8828678c23cc623287f7650f3790d4))
* **ui:** upgrade header search combobox and hardening ([074a384](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/074a3847d03e5dfbbfb53bb46504baf12a12c44c))

## [0.65.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.64.0...next-dato-v0.65.0) (2026-12-02)


### Features

* **shopify:** add new environment variables, implement hybrid commerce fields in product pages, and enhance cart functionality with free gift logic ([113b762](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/113b762774267719a184b65114024f3442ba8bf0))


### Chores

* **codegen:** regenerate schema after productPageHybridCommerceFields ([e39e9b8](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e39e9b88d8dccdc3d7d6a7a718b68d862a39bb09))

## [0.64.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.63.2...next-dato-v0.64.0) (2026-12-02)


### Features

* **nav:** enhance header components with responsive spacing and category image handling in queries ([f46f4e8](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/f46f4e835b6b786180b2007938afc275759a8dff))


### Chores

* **docs,nav:** fix SHOPIFY.md scope note, hide empty mega-menu image box and sync schema ([6bc580d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/6bc580dfde745c0533c7693a98752b5aced19aa9))

## [0.63.2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.63.1...next-dato-v0.63.2) (2026-11-27)


### Bug Fixes

* **a11y:** omit CMS aria-label when it fails Label in Name ([39fd796](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/39fd7968b2a7cc5e3585f0a8fa04f9262d1f00f6))


### Chores

* **deps:** bump the npm-minor-patch group across 1 directory with 26 updates ([49b9df6](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/49b9df69fde136b70c083d97d6135348102a304d))
* **deps:** bump the npm-minor-patch group across 1 directory with 26 updates ([364da4c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/364da4cea717f0b77c886836c738fa72f3975463))

## [0.63.1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.63.0...next-dato-v0.63.1) (2026-11-27)


### CI

* **security:** ignore Dependabot major version PRs ([354c050](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/354c050e5bb1bc0deb1b2df6c049ed85760d76a8))
* **security:** ignore Dependabot major version PRs ([c7e70b2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/c7e70b251a3a01e9df5a19f0cebbb672d28a70ea))

## [0.63.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.62.0...next-dato-v0.63.0) (2026-11-26)


### Features

* **config:** enhance image handling and preloading for product galleries ([496d3b5](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/496d3b543641b1da37592b0a28f2bf23a2d06e7c))
* **config:** enhance image handling and preloading for product galleries ([572141f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/572141f6000468c4915c7b4d24c9ed803f92cfd6))
* **docs:** update AGENTS and SECURITY documentation for improved clarity and new testing commands ([b90e5dc](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b90e5dce864dd005ba01fe90b08cdfba88fbd7c2))
* **proxy:** enhance CSP handling in proxy requests ([3d2eea2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/3d2eea2f5405124af9e1b6653e39cacb382bfec3))


### Bug Fixes

* **config:** disable experimental inlineCss due to CSP limitations ([1a3183d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/1a3183d8695e273d207758f367446fb067f7f9fb))

## [0.62.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.61.0...next-dato-v0.62.0) (2026-11-26)


### Features

* **ui:** enhance header search form with clear button functionality ([90fe9fd](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/90fe9fdaa50cff540684de4a8311ffe4ba87582a))
* **ui:** refine hero PT copy, card ratings and mega-menu keyboard ([be1fb36](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/be1fb36b01bdfa83ce43584b4781ca9d842e91be))


### Bug Fixes

* **ui:** densify PDP buy box and clean EN product titles ([3c8cf70](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/3c8cf7017b40c0d64c8d62038ffd0279cd9a9f09))
* **ui:** stop header search preview colliding with /search ([366bd92](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/366bd92a547c00206d910ac4d3f31b5e82d7f6c6))
* **ui:** unblock header search chrome and tighten CRO cues ([5c3d584](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5c3d5843752e6a4e03873b16ea479d5ab2b74959))
* **ui:** unblock header search chrome and tighten CRO cues ([ecf0a2c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/ecf0a2c5287d759f082def8eb5ce3c873f47948d))
* **ui:** update a11y skip-link to universal id and remove dummy footer link ([b99cbdd](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b99cbdddbb4b56074275860d0268f31da08c2e47))


### Refactoring

* **ui:** update aria attributes in header search form for improved accessibility ([7a69a83](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/7a69a8348c588704b87dd45ef302f8b7913b7c82))

## [0.61.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.60.0...next-dato-v0.61.0) (2026-11-24)


### Features

* **cart:** enhance cart and checkout experience with new trust and shipping features ([8a62968](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8a629685af8f851ca8037a5c3dfa6255c05e3058))
* **cms:** add Pix discount field and shipping estimate copy for market policy ([1c0f78f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/1c0f78ff0a6347b417c0c81a4a288df6456efdf6))
* **cms:** enhance product pages with warranty and refund policy details ([93462e7](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/93462e71262e259ef2409e4aeba469a8e4fbd2a1))
* **cms:** enhance PT-BR content and normalize product titles ([0630116](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/06301167702e11bbed2e2d977ed7f6bf85738890))
* **nav:** add categorized mega-menu, visible search field and refine PT-BR labels ([dd7ef5c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/dd7ef5c7e0ef731f3ab4c43d6c1c57b837cd12ee))
* **nav:** add categorized mega-menu, visible search field and refine PT-BR labels ([46945f8](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/46945f8815607c2ade03adc33af197674a8c5cd8))


### Chores

* **cms:** seed mega-menu content and patch best-of landing labels ([6e158a7](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/6e158a7602b91ba5ed13b22151cc09de21f15c9f))

## [0.60.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.59.0...next-dato-v0.60.0) (2026-11-19)


### Features

* **ui:** add new UI strings for cart and footer components ([38c111b](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/38c111bc09cbc8b4bce6dc4f0fccf610c59b9c24))


### Chores

* **dependencies:** update Next.js and ESLint configuration to version 16.4.6 ([c36b427](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/c36b427a4cb8c7f54f8e6a26fe787fbfed611230))

## [0.59.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.58.0...next-dato-v0.59.0) (2026-11-15)


### Features

* **catalog:** add size and currency-scaled price URL facets ([f19802a](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/f19802a6f6d0141056527327f2fa26078749d538))
* **cms:** add purchasable blog product card, market policy table and CMA scripts ([74fbfd9](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/74fbfd9bd7777735ea3676d4a6d3a047526081a8))
* **datocms:** update structured text links for Post and Page records ([bfdd197](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/bfdd19782309cdf338a9c24cf6c472e9b399abad))
* **pdp:** add review rating histogram and product Q&A section ([890fd58](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/890fd5857859c0d65f027f96a2003fc56f124ea4))
* **shopify:** add compareAtPrice, discount helpers and variant size extraction ([074f164](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/074f1642e797335a78656fca73aa6916ad7588b4))

## [0.58.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.57.1...next-dato-v0.58.0) (2026-11-13)


### Features

* **catalog-filters:** implement catalog filters UI components and localization support ([4b09bf4](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/4b09bf4d72f2f175acbf8f2970ba9bede327e60f))
* **datocms:** add new UI strings and clean footer search functionality ([df03b89](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/df03b897a102ca66db5f3ec386cf684f94b99664))
* **datocms:** enhance home landing and featured boards setup ([cf7889d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/cf7889dff8fde7d2f01566566f1aa22a75570d77))
* **header:** enhance global header and search form functionality ([7496f3c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/7496f3c2d2835b2acee7eb592c5a8a35bcf2b112))
* **ux,datocms:** UX principles and audit skills for improved UI design and UI strings and clean footer search functionality ([da48dc2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/da48dc2225dff8e0e4e3c36e042b6b9f25789f4f))
* **ux:** introduce UX principles and audit skills for improved UI design ([4683b0b](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/4683b0b6975ca71c14d6b731d9b4af4d92c18315))

## [0.57.1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.57.0...next-dato-v0.57.1) (2026-11-11)


### Bug Fixes

* **config:** update image device sizes and improve product card responsiveness ([a2272c0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/a2272c052e2119231b27464c34ca8ffcfd88e828))
* **styles:** enhance link visibility in structured text ([4afb9f1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/4afb9f1630e33d7a42f408327be6db4ab7817cc7))

## [0.57.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.56.0...next-dato-v0.57.0) (2026-11-11)


### Features

* **ui-strings:** add UI strings for snowboard and empty states ([9f9a0e3](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/9f9a0e3f24092ea65aef85661692b0e50f644118))

## [0.56.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.55.0...next-dato-v0.56.0) (2026-11-10)


### Features

* **faq:** create Shipping & Returns FAQ page setup script ([7c71ffd](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/7c71ffd028aec3c4325b2e2e75b1813f3234f53b))
* **landing:** add script for setting up Best of landing page ([0a87147](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/0a87147da148c83eef98601395cc23ff3600a252))
* **security:** add X-Frame-Options header and update security checks ([b4335a1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b4335a1f2af360796c3011ab3bd4ca50dd85e8bc))


### Refactoring

* **pages:** remove loading components and update page handling logic ([5aa2501](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5aa25019c164479278222b6a700cb5c9a7f3e129))
* **wishlist:** simplify WishlistView by integrating copy retrieval directly ([8365275](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/83652758c93162e1ecf00ec177009af8630bc5d9))

## [0.55.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.54.1...next-dato-v0.55.0) (2026-11-09)


### Features

* **wishlist:** implement wishlist functionality and integrate with product pages ([8ecb0db](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8ecb0db6fc8e43c4a4a04d38b6508da96d2160db))


### Refactoring

* **components:** enhance blog and author pages for improved layout and styling ([f80743f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/f80743fd6635018f4a4c4ac2f39f21d35e6bc932))

## [0.54.1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.54.0...next-dato-v0.54.1) (2026-11-06)


### Refactoring

* **components:** enhance CmsPageArticle, HeroSectionBlock, and PostCard for improved accessibility and styling ([c3fee9a](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/c3fee9af5b72189b7872f9113c0e322b8e016e77))
* **components:** enhance ContactForm and ContactFormSectionBlock for improved styling and structure ([1487d7c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/1487d7c3079fe7e67542196e08351a5177097f82))
* **components:** enhance PostCard and BlogPostsSectionBlock for improved styling and structure ([8b4e9bb](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8b4e9bbcd07f42d9e82a8a6caba5d8e20e2e70b3))
* **components:** enhance SearchForm and SearchResults for improved styling and structure ([8627e9a](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8627e9a890a4f1b849785d8d56084f1dc0287923))
* **components:** enhance StatsSectionBlock and StepsSectionBlock for improved styling and structure ([286e492](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/286e4928bc1f865ecd01ff581042f8dfb03a3aa1))
* **components:** enhance TabsSectionBlock and TabsSectionInteractive for improved typography and structure ([515b59d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/515b59d1a36f3c17ca2a3c50a251d9a44bb94248))
* **components:** enhance TextSectionBlock for improved styling and structure ([96b3171](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/96b317134b2ed7b2cfb1d259277c744c4b9975fe))
* **components:** standardization of sections using ui-visual.mdc ([8a514cb](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8a514cbd0a8c8404f71d2b9763d781f6a7024594))
* **components:** update LogoGridBlock for improved typography and structure ([b434736](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b434736631093bc24dc6118311bb8b3749bc2da2))
* **components:** update TeamSectionBlock for improved styling and structure ([8810d9c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8810d9c3119cf85ca62ae362623a2f56f30668d5))

## [0.54.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.53.0...next-dato-v0.54.0) (2026-11-05)


### Features

* **container:** update container component and layout rules for improved consistency ([75b3e27](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/75b3e272b0e7db4e966f07e01d4115a924410e7e))
* **ui-visual:** enhance UI components and typography for improved design consistency ([98a3d3a](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/98a3d3a194804b28021d51816c05957e31c72753))


### Refactoring

* **components:** update button and typography classes in CtaBannerBlock for consistency ([81cd450](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/81cd4507f72bed3225dcba2baa2f4b90b2a8eef3))
* **components:** update CatalogProductCard and HeroSectionBlock for improved structure and layout ([d622df5](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/d622df516ffd5d91edaa7fbe07f96fd4098e95b1))
* **components:** update FAQ and Reviews section for improved typography and structure ([b742d33](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b742d33836ad9abe6677dc1e822ceb181e59415b))
* **components:** update PricingCard and PricingSectionBlock for improved styling and typography ([620c830](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/620c830868dfaf0b43d66f54633e4c04c3c69c57))
* **components:** update typography classes in FaqGroupAccordion and FaqGroupBlock for consistency ([e0ce610](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e0ce6103ff2dbb31d42e1f2bd6781aa8b4fbf122))
* **components:** update typography classes in FeatureGridBlock and FeatureGridCard for consistency ([50d93d1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/50d93d11aed36464b0ffac0353e99d4ad276ccd5))

## [0.53.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.52.0...next-dato-v0.53.0) (2026-11-05)


### Features

* **home-landing:** create setup script for home landing page with localized content ([cff3e07](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/cff3e07b5f40fff6585beeec24f106dc7f019e01))

## [0.52.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.51.0...next-dato-v0.52.0) (2026-11-04)


### Features

* **image-loading:** add fetchPriority prop to CatalogImage for optimized loading behavior ([8afde3f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8afde3fd991cd3e879fc265b9138bf2c5444a53d))
* **locale-switcher:** implement API for locale switching and add tests ([002de1f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/002de1f71ab8f913104da20de877bb5c904c1f92))

## [0.51.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.50.0...next-dato-v0.51.0) (2026-11-03)


### Features

* **seo:** enhance image loading priority for better performance ([5f9154f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5f9154fd6427cd44e40dbba218d5936a25c048b4))

## [0.50.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.49.0...next-dato-v0.50.0) (2026-11-03)


### Features

* **llms:** enhance LLMS catalog structure and SEO title handling ([ac9f2e6](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/ac9f2e63f53a3230bcec424ebf58a90dabd0ab82))

## [0.49.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.48.0...next-dato-v0.49.0) (2026-11-02)


### Features

* **security:** enhance security measures and documentation updates ([bf1366f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/bf1366fd7b67977077d81cefc18527bc6f68eae5))


### Bug Fixes

* **tests:** update error logging in webhook tests for better type safety ([8e3ae55](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8e3ae55aa753eee6ccf32219e192ddf05c2e1eb0))

## [0.48.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.47.0...next-dato-v0.48.0) (2026-10-30)


### Features

* **data-name:** add blog author and category dynamic pages along with UI components and DatoCMS utilities ([14ba3dc](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/14ba3dc52241acc4a16a9bfed565627b7bdad841))
* **dependencies:** update next and eslint-config-next to latest versions ([8ec98ee](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8ec98ee57894cd1be086e33ccbf1865665bbfdad))
* **skills:** add better-writing and interface-review skills with documentation ([7165949](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/716594995203a7c6f8ce73f2694f87d7686f7e22))

## [0.47.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.46.0...next-dato-v0.47.0) (2026-10-19)


### Features

* **cart:** enhance cart functionality and UI components ([adbeb15](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/adbeb1595b7c52baa4aa5f343d82e65d88607e02))

## [0.46.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.45.0...next-dato-v0.46.0) (2026-10-17)


### Features

* **cart:** implement cart drawer with quick access and low stock notifications ([01ddc7e](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/01ddc7e4b62db88a374d2d9b9b74036888c4c638))
* **ui:** enhance UI strings handling for low stock notifications ([285f3ce](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/285f3cea08b62006f5fd4077ddd33aa05feb7e05))

## [0.45.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.44.0...next-dato-v0.45.0) (2026-10-15)


### Features

* **ui:** add loading skeletons for product, collection and account routes ([33229e9](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/33229e982d82555f18861be9059e241cb99cfa61))


### Bug Fixes

* **codegen:** introspect the CDA without strict mode to match runtime reads ([18b5396](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/18b53964334258fb69789f9019f3ffbe1b140c48))

## [0.44.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.43.0...next-dato-v0.44.0) (2026-10-15)


### Features

* **cms:** add ui_strings singleton with code defaults for cookies, cart and account copy ([3306ab1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/3306ab1de8a1768f45a2105dd51946ca2e7b691f))
* **cms:** drive product shipping and return JSON-LD from market_policy ([871965b](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/871965b3aa5cf90be653b74c83dc2ce621256a69))


### Bug Fixes

* **cms:** avoid explicit unknown in ui_string seed script ([d49c428](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/d49c4286d584313f92abe9186cbaed3d7cf25a83))
* **cms:** rename ui_strings model api key to singular ui_string ([017e58e](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/017e58e9951ecd09339cc68f9db9b93e32b9a598))
* **deps:** skip optional peer resolution so npm ci accepts the lock file ([b45083d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b45083d79fc53c31a194410dba05e31ad786d575))


### Chores

* **cms:** point staging profile to new Dato project 236271 ([09bc20d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/09bc20d89fc3466af0720b75533a0de7f3f983a2))


### CI

* **cms:** read production migrations through the CDA instead of a CMA token ([341b0fb](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/341b0fbfaefc2115fd050168b62286f5c9c855f7))
* **cms:** turn the migrations warning into an ordered release checklist ([5815ad7](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5815ad7ea47c07329e184febaff5cf45ca8efb91))
* **cms:** warn on PRs when production lacks Dato migrations ([01d0258](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/01d0258cf7bab92953201316d25ca60da658f56f))
* run Lighthouse only on the home page ([2c7dd82](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/2c7dd822a52b5ad8deda6366c7d3825416adac7c))

## [0.43.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.42.0...next-dato-v0.43.0) (2026-10-13)


### Features

* **next:** allow consent-gated GA4 and Shopify privacy hosts in CSP ([c80f97f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/c80f97f229c3d0b73e9a8441578778aeae58bcbe))
* **next:** distributed rate limit with Upstash Redis ([7897cef](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/7897cef3b49718b3d4d86929ea1ae733106a0068))
* **next:** revalidate products on Shopify inventory webhook ([706ce95](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/706ce954a716828c84932e0fa23f649a1d1dfd35))
* **seo:** add sku, brand and merchant policies to Product JSON-LD ([b8bda0a](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b8bda0a9c6101d098e9dac634a0fd19f59830c56))
* **ui:** add cookie consent banner with Shopify customer privacy sync ([8b8b4f6](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8b8b4f66da658ca79f7365ec742bbae7d0385dbc))


### Bug Fixes

* **next:** keep account and cart paths when switching locale ([e1ff2d2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e1ff2d29d2a0f477c0a7eef373ad671ea50ed5f9))
* **ui:** show cart unit price from line cost ([38d46c2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/38d46c2e3305f1b51c8dd0424c9a25988bc4914c))
* **ui:** translate error boundaries and focus the heading ([adb28aa](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/adb28aa26696d39e211e7699e3014885e1ad325f))


### Performance

* **next:** cache Shopify catalog reads with tags ([1eae41d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/1eae41da4f9c99ef933f21361650478af018dd77))


### Chores

* **env:** update .env.example with improved comments and new SEO shipping configurations ([697c1ce](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/697c1ce3dd6e528cd5bfd023c13b35858ca1805e))

## [0.42.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.41.0...next-dato-v0.42.0) (2026-10-13)


### Features

* **next:** add Shopify customer account login ([3dbf2bc](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/3dbf2bcfb49e8fc785ac717c75b7cdd9b59f5d27))
* **ui:** add account page and header link ([c0a2990](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/c0a29905eb5cd2277dd1316a85e8c8a1aad2ea86))


### Bug Fixes

* **next:** return real 404 by dropping route-level loading UI ([397512a](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/397512ac406a1aac1644215a1e0700885c3f836b))


### Documentation

* **agents:** update section header for clarity ([959f9dc](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/959f9dc4e206ce318d8230cccd93f02b15ad27fa))
* customer account setup ([85cb314](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/85cb314e8d3ddac30beb6448794f794ab6907350))
* **env:** update example environment variables with additional instructions for generating secrets ([88fc53d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/88fc53d3a1c4a918690b1e1ebf428ab7faaeaea3))

## [0.41.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.40.0...next-dato-v0.41.0) (2026-10-12)


### Features

* **cms:** add Shopify collections page setup script ([8f06d05](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8f06d05c5880d9a0258418fe6fde66bc5c5cc2c9))


### Bug Fixes

* **next:** sync Shopify cart country with locale ([8dac8f0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8dac8f090b3f5aa6997b962cd7175a996837c787))
* **seo:** fall back to site description in product and collection metadata ([751d1a1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/751d1a195411dbe3d2e93d2087a5443ff4fa6cf2))
* **ui:** center cart summary box ([84525cd](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/84525cd21f597e45a5ffbeb963aa77d2156fd143))
* **ui:** tidy cart line layout and summary ([e4289bf](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e4289bf93f198aa8ea705bcb05a7c7a6c02a9d2f))
* **ui:** use h2 for footer column headings ([ea4e6b9](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/ea4e6b9c02f2e22807a6163bfddf3a1a69ab2780))


### Documentation

* add Shopify go-live checklist ([e67268a](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e67268ac925aea47bf0a412870f5b0c815fabe82))


### Chores

* add Lighthouse shop paths script ([9bbb415](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/9bbb415a643963b0fc5d23bd22693e125a00fd47))

## [0.40.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.39.0...next-dato-v0.40.0) (2026-10-12)


### Features

* **cms:** add Shopify store page setup script ([465cab6](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/465cab64032b2713b8c75de0489ad076ac8e2816))
* **datocms:** add DatoCMS schema release workflow and related scripts ([5e7374b](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5e7374b8cbaa376d6696e246a5492b17bdaad0b3))


### Chores

* add .cursorignore file to manage AI access and exclude sensitive files ([80e5f4b](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/80e5f4bebe0164920d78307684ed47f5c9a41439))
* add cursorignore and indexing ignore for context savings ([9155c08](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/9155c0882b1a7fbfa8e5995b0db346ddf41c417c))
* archive unused Dato repo-maintenance skills ([153956f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/153956f5bf6379e0304d4c68f8e6edc19c689ae2))
* **deps:** bump Shopify Storefront API to 2026-07 ([d66eb19](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/d66eb1996df514a4796e31921bdcf876c3afeb22))
* replace shell-guard hook with cross-platform Node script ([d0950e9](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/d0950e9a10828d0de8e807dea4b3cf4a3c4d13bc))
* scope web-excellence and security rules with globs ([9e06126](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/9e061267c3853e6340fd91d03def6585dac6b42a))
* stop tracking .npm-cache ([8bb0a3d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8bb0a3dcb6c1a071288a53280b8a5a545344a9ee))

## [0.39.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.38.0...next-dato-v0.39.0) (2026-10-10)


### Features

* **product-page:** integrate product variant picker and enhance product display ([21d9e31](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/21d9e31e8a263a3c3584f5500b3c3f759b40c592))

## [0.38.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.37.0...next-dato-v0.38.0) (2026-10-08)


### Features

* **datocms:** add staging profile and bootstrap script for schema management ([f43b897](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/f43b8978cde8b8087cb5616cacc91d22d87aa592))
* **datocms:** enhance caching and data fetching for global settings and layout chrome ([d5f04a4](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/d5f04a471cfb18cfb6071bb8357cde90820e5fad))
* **datocms:** enhance GraphQL code generation and schema management ([12cc5ac](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/12cc5ac25627439402edfdaa09d4bb82a6a94fe9))
* **datocms:** update staging configuration and enhance migration scripts ([433a886](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/433a88647090f7ffcc6c32d6a2f0bc34112c0e58))
* **feature-grid:** enhance feature grid cards with catalog sources and storefront integration ([7367379](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/7367379f406cd6a01748c5081387d3c1a2b46232))


### Chores

* **deps:** bump next, sharp and datocms CLI; pin patched source-map-js ([a7ccd0d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/a7ccd0d1ac1198a234912b2b086c884a5fd0f44c))

## [0.37.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.36.0...next-dato-v0.37.0) (2026-09-20)


### Features

* **cms:** enhance content listing configuration for blog and Shopify ([48fc2b6](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/48fc2b6fef2ed22a1a6af5e518d3050be0ed7bc4))

## [0.36.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.35.0...next-dato-v0.36.0) (2026-09-18)


### Features

* **datocms:** add internal link support for product and collection pages ([07eccff](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/07eccfff769583740c55d00907703e620e52d158))

## [0.35.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.34.0...next-dato-v0.35.0) (2026-09-18)


### Features

* **shopify:** enhance storefront integration with locale support ([20b3a0c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/20b3a0ca28cd3c963fc9b5452e09021fc3497139))

## [0.34.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.33.0...next-dato-v0.34.0) (2026-09-18)


### Features

* **cms:** unify content listing section for blog and Shopify ([dbea5a2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/dbea5a2642c9234e52ddf45e3ca71292a47ef2fa))

## [0.33.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.32.1...next-dato-v0.33.0) (2026-09-17)


### Features

* **shopify:** implement collection page synchronization with Shopify ([c68d758](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/c68d7586a6ab7cdbf79a0c35bc1f483a5e8e223d))

## [0.32.1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.32.0...next-dato-v0.32.1) (2026-09-16)


### Bug Fixes

* **cms:** keep empty locales when syncing product copy from Shopify ([41f53aa](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/41f53aab8491b514041e58d93f9897c533d9fcbd))

## [0.32.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.31.0...next-dato-v0.32.0) (2026-09-16)


### ⚠ BREAKING CHANGES

* **cms:** product_page.lead foi renomeado para description e product_page.body foi removido em PRODUCT_PAGE_BY_HANDLE.

### Features

* **cms:** rename product_page lead to description and drop body ([374ddb4](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/374ddb4242cc4862f8b17568764ec74b43e57fa1))

## [0.31.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.30.0...next-dato-v0.31.0) (2026-09-16)


### Features

* **shopify:** update access scopes in shopify.app.toml to include read_locales; enhance webhook response to include warnings and error details; refine tests to handle missing translation scopes and improve error reporting ([ce6d50c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/ce6d50c2474814d8f3d1ba29203974858c0e388f))

## [0.30.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.29.0...next-dato-v0.30.0) (2026-09-15)


### Features

* **shopify:** enhance product title synchronization by adding support for multiple locales; update webhook handling to include translations for PT/ES; refine documentation for environment variable requirements and usage ([ed277f8](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/ed277f8ef569cdb2262c0c557f5893990cc0711e))

## [0.29.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.28.0...next-dato-v0.29.0) (2026-09-15)


### Features

* **shopify:** enhance Admin API token handling for product title synchronization; update environment variable requirements and documentation for client credentials usage; improve webhook error handling ([200725a](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/200725a56263b0141ee4c27ee1447ce30edf05de))

## [0.28.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.27.0...next-dato-v0.28.0) (2026-09-15)


### Features

* **shopify:** implement product title synchronization from Dato to Shopify via webhook; enhance environment variable handling for Admin API; update documentation for new webhook and environment requirements ([13fe61b](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/13fe61bef2cff952d847bed85a37c5b49e31dc7a))

## [0.27.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.26.0...next-dato-v0.27.0) (2026-09-15)


### Features

* **shopify:** add backfill script for existing Shopify products; update documentation with backfill instructions and usage ([43c8953](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/43c89535fe40dd43ccc9a29878a8718f6bac9baa))

## [0.26.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.25.0...next-dato-v0.26.0) (2026-09-15)


### Features

* **shopify:** add shopify.app.toml configuration file; update .env.example and documentation for webhook setup and environment variables; enhance .gitignore for Shopify CLI cache ([18ec341](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/18ec341f03e29a504beaaa958fcc1d6ca4d741e7))

## [0.25.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.24.0...next-dato-v0.25.0) (2026-09-15)


### Features

* **datocms:** refine DATOCMS_ENVIRONMENT handling for Shopify integration; set default to 'main' and update documentation for clarity on environment usage ([ece81f5](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/ece81f52ed1dd6233ce13fe83efb3b7dee978d50))

## [0.24.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.23.0...next-dato-v0.24.0) (2026-09-15)


### Features

* **datocms:** update environment variable handling for Shopify integration; set DATOCMS_ENVIRONMENT as mandatory for webhooks and update related documentation ([32280ab](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/32280abd9d458d2e5ecfadd48c4a12bc8eac8d54))

## [0.23.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.22.0...next-dato-v0.23.0) (2026-09-14)


### Features

* **datocms:** enhance CMS page article component by resolving visible page titles; refactor feature grid block to conditionally render carousel; update global header theme toggle to support locale; improve blog posts carousel accessibility; add theme copy localization; implement tests for latest posts and theme copy ([b0adc09](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b0adc097aa6b9f14bbbae65fcb7a954fb3907f84))


### CI

* **e2e:** retry Playwright Chromium install on APT mirror flake ([0dbd648](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/0dbd6486ff99c7f4fec081aaa71fe35efa249a41))

## [0.22.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.21.0...next-dato-v0.22.0) (2026-09-14)


### Features

* **shopify:** integrate Shopify product management; add webhook for product updates and create migration for product page schema; enhance documentation for Shopify integration and update environment variables in .env.example ([1627d88](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/1627d880cdf130392cb572bc21f0b50aa975c5fa))

## [0.21.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.20.0...next-dato-v0.21.0) (2026-09-14)


### Features

* **datocms:** update GraphQL queries to support dynamic locale for posts and authors; refactor search data structure to consolidate post retrieval ([1ae0c57](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/1ae0c57cb984ac69b81e07f159fba2dc19b3f77d))

## [0.20.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.19.0...next-dato-v0.20.0) (2026-09-14)


### Features

* **search:** implement header search functionality; add migration for header search settings and components; update DATOCMS.md documentation to include new header search options and behavior ([2144fe5](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/2144fe5d68ba79fb101cb80752685e4934576838))

## [0.19.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.18.0...next-dato-v0.19.0) (2026-09-13)


### Features

* **datocms:** add migration to allow relative and absolute URLs for navigation item links; update field validators and hints for improved user guidance ([ab9ad73](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/ab9ad73939da0889c0c227b17fcffd64d62c807c))

## [0.18.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.17.0...next-dato-v0.18.0) (2026-09-13)


### Features

* **datocms:** add SEO settings and analysis fields for legal page; implement migration to create and update fieldsets and fields for enhanced SEO management ([b1ed760](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/b1ed7605446f453e51b100e4bbfb745865d0dc4f))
* **datocms:** enhance legal page SEO settings; add migration for SEO fieldset and fields; update DATOCMS.md documentation to reflect new SEO configuration for legal pages ([52aa4b4](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/52aa4b46fa5779be2bb4822a8c7a03bbc6aa0e72))
* **datocms:** implement legal page functionality; add migration for legal page schema and SEO settings; enhance GraphQL queries for legal page retrieval; update documentation in DATOCMS.md for legal page setup and usage; introduce components for rendering legal pages ([8247cca](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8247ccafc3d2fbf64035f52e227390fa512cdf1f))

## [0.17.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.16.0...next-dato-v0.17.0) (2026-09-12)


### Features

* **search:** implement search functionality with dedicated page and components; add search section block for structured search results; enhance search query handling and metadata integration; update documentation in DATOCMS.md for search setup and usage ([aedafa7](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/aedafa784c6059d7468c896059b93aaa159a5453))

## [0.16.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.15.0...next-dato-v0.16.0) (2026-09-12)


### Features

* **datocms:** add contact page functionality; implement contact form section with migration for CMS integration; update GraphQL queries and types for contact page retrieval; enhance DATOCMS.md documentation for contact page setup and usage; refactor components to support new contact form structure ([93a007e](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/93a007e7dc05c3dacb6c0181f32b4fa9cd3fad07))

## [0.15.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.14.0...next-dato-v0.15.0) (2026-09-11)


### Features

* **datocms:** implement blog index page configuration; add migration to link global settings to blog page; update GraphQL queries and types for blog index retrieval; enhance documentation in DATOCMS.md for blog page setup and usage; refactor blog-related components to utilize new blog index structure ([339b973](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/339b97308857c728926f9d58f48e57a141997c0d))

## [0.14.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.13.3...next-dato-v0.14.0) (2026-09-11)


### Features

* **datocms:** introduce Text section with structured text support; add migrations for text header and body fields; update GraphQL queries and types to integrate new TextSectionRecord; enhance DATOCMS.md documentation for clarity on new section functionality ([d7445ff](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/d7445fffa5430b63648c090261de634e09777a7f))


### CI

* **next:** fail lighthouse smoke on noindex pages ([2b2b5ea](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/2b2b5ea15566bc76e2775fde6e19be5941ea6a96))

## [0.13.3](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.13.2...next-dato-v0.13.3) (2026-09-11)


### Bug Fixes

* **next.config:** adjust output configuration for standalone builds based on Vercel environment; add comment for clarity on Next.js behavior in production ([3664ce9](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/3664ce9626eeb94debcb0c03e19dce6e29f43849))


### Chores

* **datocms:** update .env.example with detailed DatoCMS configuration instructions; add datocms.config.json for CLI integration; enhance documentation in AGENTS.md, README.md, and DATOCMS.md for clarity on CDA and CMA token usage ([58d89c8](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/58d89c820f7c84d6fb3c8b24daf7c478b27d75fc))
* **dependencies:** update Next.js to version 16.3.4 and sharp to version 0.35.4 in package.json and package-lock.json; update eslint-config-next to version 16.3.4 for improved linting support ([e99dfc6](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e99dfc6d33a2058251d78ac0bb50c562fd443e46))

## [0.13.2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.13.1...next-dato-v0.13.2) (2026-09-07)


### Refactoring

* **components:** streamline section landmark properties in FAQ and CTA banner components ([527da5c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/527da5c49515877e3ecf6dd407b173908343b2f6))
* **components:** streamline section landmark properties in FAQ and CTA banner components; ensure consistent header accessibility attributes and improve code readability ([2c68c70](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/2c68c70b3a44edce1bb3510e7cadb897cfdc318d))

## [0.13.1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.13.0...next-dato-v0.13.1) (2026-09-07)


### Refactoring

* **components:** introduce SectionTextHeader for consistent header rendering across various sections; update components to utilize new header structure, enhancing readability and maintainability; modify GraphQL queries to support text header fields ([421abec](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/421abec792881e02f18f357129767212daca6134))

## [0.13.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.12.2...next-dato-v0.13.0) (2026-09-06)


### Features

* **carousel:** introduce reusable carousel configuration and components; implement BlogPostsCarousel and BlogPostsInteractive for enhanced blog post display; update GraphQL queries and types to support carousel settings; refactor existing components to utilize new carousel functionality ([e3c6c3b](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e3c6c3b5e427f5c684e9fa798d9c44cf6cf7c61f))

## [0.12.2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.12.1...next-dato-v0.12.2) (2026-09-03)


### Refactoring

* **blog-posts:** rename LatestPostsSection to BlogPostsSection across components and types ([1ec69c8](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/1ec69c8e5c0eda97d997687d0ad0753f2a826c8d))
* **blog-posts:** rename LatestPostsSection to BlogPostsSection across components and types; update GraphQL queries and fragments to reflect new naming conventions; enhance type definitions for improved clarity and consistency ([e476b40](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e476b403cb7456f3afb5da666404f89da05e5a6d))

## [0.12.1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.12.0...next-dato-v0.12.1) (2026-09-02)


### Refactoring

* **latest-posts:** optimize latest posts catalog handling by removing unnecessary await in loadLatestPostsCatalog calls; update type definitions to support both resolved and promise states for latestPostsCatalog across components; enhance LatestPostsSectionBlock with a fallback UI during data loading ([e5d52a0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e5d52a01e5c025e970fa605a8431480f38558afb))

## [0.12.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.11.0...next-dato-v0.12.0) (2026-09-02)


### Features

* **blog-excerpt:** introduce excerpt handling for blog posts; add functions for reading and formatting excerpts, update JSON-LD generation to include excerpts, and enhance GraphQL queries and types to support excerpt data ([e39dd13](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e39dd13a18e23a89a4e843205c8abdc741d92ee1))
* **latest-posts-section:** implement Latest Posts section with interactive filtering and sorting; add GraphQL queries and types for fetching posts and categories, enhance components for displaying posts, and integrate with existing content structure ([57098ec](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/57098ec18094e8dbddce9ffff88c31bf836083c5))


### Chores

* **dependencies:** update fast-uri to version 3.1.7 in package-lock.json; ensure chalk dependency remains consistent in package.json ([12fd451](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/12fd45196805285be9cf42ccdb0e5585a230034f))

## [0.11.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.10.0...next-dato-v0.11.0) (2026-09-02)


### Features

* **content-modularity:** refactor page content handling by introducing `PageContentBlocks` component; update `CmsPageArticle` to utilize modular content structure, enhancing rendering logic and GraphQL queries for improved content management ([bd6305c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/bd6305c185b4e4588660782ceca2d946141edf72))

## [0.10.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.9.0...next-dato-v0.10.0) (2026-08-31)


### Features

* **redirects:** implement DatoCMS redirects functionality; add GraphQL queries and types for managing redirects, enhance proxy logic to handle redirects with security headers, and update tests for redirect matching and handling ([af92b74](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/af92b746dddb93a1e7375772d61b7e16ce94fead))

## [0.9.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.8.0...next-dato-v0.9.0) (2026-08-31)


### Features

* **content-link:** enhance content link handling in Structured Text and various components; implement boundary and group attributes for better CMS integration; update GraphQL queries and types for editing URLs; improve documentation for DatoCMS integration ([afd2676](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/afd267690c82d7920d670a4d9c8da29508998459))
* **datocms-editing-url:** update GraphQL queries and types to include `withEditingUrl` for proper handling of `_editingUrl`; enhance documentation for Structured Text and CMS blocks to ensure correct usage and prevent errors in published reads ([3337145](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/333714526081b5f45784193884219a15c8706345))


### Refactoring

* **global-header:** add keys to theme toggle and locale switcher components for improved rendering performance and to prevent potential React warnings ([86207aa](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/86207aa945b7d40ade117933a59411d73e3913a3))

## [0.8.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.7.0...next-dato-v0.8.0) (2026-08-31)


### Features

* **datocms-integration:** add DatoCMS skills and references for CDA; implement new skills for querying and managing content delivery, enhance documentation for filtering, caching, and environment targeting ([7cd2558](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/7cd2558369ffaebf782e09512b5f513ba1bafcc9))
* **datocms-revalidation:** implement DatoCMS webhook for on-demand cache revalidation; add necessary environment variables and update documentation for integration; enhance security measures for API access ([dcf348c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/dcf348c20dec8923baa22cc857473f5c908c1c2f))

## [0.7.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.6.0...next-dato-v0.7.0) (2026-08-28)


### Features

* **feature-grid:** implement Feature Grid block with carousel functionality; add GraphQL integration and update types for card handling ([aeb24c4](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/aeb24c47b2f43802140c4c9d0467e63e885d0d75))
* **feature-grid:** implement Feature Grid block with carousel functionality; add GraphQL integration and update types for card handling; introduce new components for card display and enhance styling for improved user experience ([4271422](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/4271422bb3b53240077f4fd584796c66012871a4))

## [0.6.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.5.0...next-dato-v0.6.0) (2026-08-27)


### Features

* **tabs-section:** implement Tabs Section block with interactive tab functionality; add GraphQL integration and update types for tab handling in structured text ([7b2a70e](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/7b2a70e687704d470980e171c2af534da449fb7a))

## [0.5.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.4.0...next-dato-v0.5.0) (2026-08-27)


### Features

* **zod:** introduce jitless configuration for Zod to enhance CSP compliance; update package.json with browserslist support and import jitless module in contact and user review entities ([d66d538](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/d66d53874dcbb2f47c7c3fa084b15100274c0db3))

## [0.4.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.3.1...next-dato-v0.4.0) (2026-08-26)


### Features

* **reviews:** enhance user review submission process with localized messages and error handling ([0a17407](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/0a1740748a98f59158d90da3b5dcc48dcd9dbb0d))
* **reviews:** enhance user review submission process with localized messages and error handling; refactor review form and section components for improved accessibility and user experience ([f3f2417](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/f3f2417a760a04d2163b02fd16975467955dc7bd))

## [0.3.1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.3.0...next-dato-v0.3.1) (2026-08-23)


### Refactoring

* **global-header:** update logo rendering to improve responsiveness and accessibility; adjust home CMS skeleton styling for better layout ([2ec8cf2](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/2ec8cf2426a9879d43d4ba171703f717be84794d))

## [0.3.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.2.1...next-dato-v0.3.0) (2026-08-23)


### Features

* **pricing-section:** implement Pricing Section block with PricingCard component; add GraphQL integration for pricing plans and enhance styling for better presentation ([48c0d38](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/48c0d38e55dd0a96e4dd5d88c8e6945fdc3ec45b))

## [0.2.1](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.2.0...next-dato-v0.2.1) (2026-08-22)


### Documentation

* update documentation to include GitHub settings and references ([645bc5c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/645bc5c8f9dac06a963636d54eaa91fe581f041d))
* update documentation to include GitHub settings and references; enhance clarity on CI requirements and Git conventions ([aa86c82](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/aa86c82df6243ebd7d632c0baa42402f3bd90d88))

## [0.2.0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/compare/next-dato-v0.1.0...next-dato-v0.2.0) (2026-08-22)


### Features

* **config:** enhance Next.js configuration with production-specific caching headers and improve image handling; update global styles for theme toggle icons and responsive design; refactor image loading logic for better performance and layout consistency ([ded34c7](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/ded34c7520979c67828f74922e51273ec7971761))
* **container:** introduce a new  component for consistent layout management across the application; update various components to utilize  for improved responsiveness and structure ([81aee26](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/81aee26a39e3c159d20bb826dd1167ff9219e897))
* **datocms:** enhance block attributes handling by integrating cmsBlockAttrs for improved DOM identification across multiple components ([270ca69](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/270ca6914440ea9bf1e6d63f65089252c1dae277))
* **enterprise-next-datocms:** Add initial project structure with Docker support, environment configuration, and essential files for Next.js and DatoCMS integration. Includes .dockerignore, .env.example, Dockerfile, and setup scripts. Introduces ESLint and Vitest configurations, along with Tailwind CSS setup and various project rules for architecture, security, and testing. ([8218f81](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8218f81eed222b6535ec88f61a72a69003871b6a))
* **lighthouse:** integrate Lighthouse CI for performance monitoring; add Lighthouse configuration file and GitHub Actions workflow; update ESLint rules to restrict imports in core and component directories; enhance contact form handling and improve SEO metadata generation across various pages. ([17cb839](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/17cb839477d9525892a66445d665167748c42bfa))
* **lighthouse:** introduce stable paths for Lighthouse CI and update configuration to dynamically fetch URLs; enhance GitHub Actions workflow with smoke tests for HTTP 200 responses ([6105386](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/6105386621c1b6afa226f3d5fa2bdbfd3e043892))
* **lighthouse:** update Lighthouse CI configuration to support multiple devices, increase number of runs, and adjust performance thresholds; add .lighthouseci to .gitignore and update nanoid dependency ([951df13](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/951df13cad63897a91fe73552f87384e18f9b292))
* **locale:** update routing and metadata handling to support locale-based URLs ([a553d6d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/a553d6df22a395183d1bf0a179bef9ada38896b2))
* **locale:** update routing and metadata handling to support locale-based URLs; enhance Lighthouse configuration for improved testing; add global error handling and new components for better user experience ([6192b62](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/6192b625ff90cfa9b2d83ffd06ca442356f94c2f))
* **logo-grid:** add Logo Grid block component with marquee and grid layout options; implement styles and GraphQL integration for logos; enhance structured text handling to support new block type ([e9075fe](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e9075fe49040a561177162dc90a029476a34a2a0))
* **logo-grid:** enhance marquee functionality and layout; add temporary cursor ignore to .gitignore; improve logo rendering logic for better responsiveness ([3a073f8](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/3a073f8b6f3040653aaf8941bcc772b2995ae5ec))
* **proxy:** implement security headers in proxy responses and add unit tests for locale redirection and header validation ([f018f7f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/f018f7fdd45aa8a5166457ae108b2c4961d20b53))
* **release:** add release configuration and manifest files; introduce new markdown rules for DatoCMS and Git conventions ([45434a0](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/45434a0188c3ae61ef3fe8e8846e99a6177b9cfb))
* **reviews-section:** add Reviews Section block with GraphQL integration; update types and queries to support user reviews; enhance ESLint configuration for component imports ([58c4055](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/58c4055762688fe9ab32149f9813ba9f094377fa))
* **seo:** enhance SEO and image handling by introducing locale-based metadata generation ([6a2427d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/6a2427d7de779e608de4b13fc4952ecf1c7e5199))
* **seo:** enhance SEO and image handling by introducing locale-based metadata generation; update image sizes for better responsiveness and performance; improve fallback alt text for images across various components ([7ed051f](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/7ed051fd682b8c5e46dc72e6d97ef71999769102))
* **seo:** enhance SEO metadata handling by introducing fallback titles and updating hreflang path generation ([a284a72](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/a284a720cdcd10bddd4d9993613bf19aac340a8f))
* **seo:** enhance SEO metadata handling by introducing fallback titles and updating hreflang path generation; add support for video captions in structured text and improve image loading with responsive srcSets ([afa7303](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/afa730382eb058af49f160b729e258ce32f98070))
* **seo:** implement site SEO integration with DatoCMS- [#19](https://github.com/ezequiel-da-silva/enterprise-next-datocms/issues/19) ([91599b8](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/91599b8fd0723102cbac2e27b9ffafd0a2a747d2))
* **seo:** implement site SEO integration with DatoCMS; add new getSiteSeo function and update components to utilize site metadata for improved SEO handling ([5a3618a](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5a3618a3b8a9f7484aa60599e2baf2fb5b294beb))
* **styles:** enhance typography for structured text and improve logo grid rendering ([5f02ef3](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5f02ef3f97eec741b4bdb6713fb351430b3f8838))
* **styles:** enhance typography for structured text and improve logo grid rendering; add lazy loading for review form component; update global styles for better accessibility and responsiveness ([73e603d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/73e603df8a5595fc325fa259711da575dc5e51ac))
* **video:** implement video source resolution using Mux for enhanced video handling ([5b5ddca](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5b5ddca8d3b2b866cc22b5dccbef27496192cf0d))
* **video:** implement video source resolution using Mux for enhanced video handling; update structured text block to utilize new video resolution logic and improve CSP for media sources ([efca020](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/efca0205eb7cb12ee3e68c57948b7e92119a44c3))


### Bug Fixes

* **ci:** update package-lock.json to align ajv and eslint dependencies ([8fdef11](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/8fdef113c0608ac8ec47f7409532d4cbf3d74df3))
* **lighthouse:** disable eslint rule for require imports in lighthouse-paths and lighthouserc configuration files to improve compatibility with CommonJS modules ([382e2f7](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/382e2f778d6876a5f6ea7b6845019d0d9220c397))
* **security:** scoped NODE_ENV to start server step so devDependencies install properly ([1729a93](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/1729a93190ec2cae31148de6fb3682e6b43c3f49))
* **video:** Improve video loading performance by adding aspect ratio styling to prevent layout shifts ([14b1855](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/14b1855d501a9b0824347b6f07d2fa5fde81c465))
* **video:** improve video loading performance by adding aspect ratio styling to prevent layout shifts; limit thumbnail width to optimize loading and reduce CLS impact ([0a5b50d](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/0a5b50d28290ebcb33db0b7b3878bef8e54cb21f))


### Refactoring

* **contact:** remove unused export of ContactActionState; add spacing for improved readability in submitContact function ([5f5bf44](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5f5bf446a99033412a2cd0389d39dd6525a2422f))
* **locale-switcher:** implement locale switcher component with dropdown menu ([faa0999](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/faa09999114394a7a9bb4cb1f0e93e45a0f67d6e))
* **locale-switcher:** implement locale switcher component with dropdown menu; enhance global header and navigation for improved accessibility and user experience; update ESLint configuration and various components to support new locale handling ([7a511e9](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/7a511e9984fd9ea2e60b2c400c686e3b555fa84f))
* **logo-grid:** improve LogoCell component accessibility and styling; update alt text for logos and enhance layout responsiveness ([91fe297](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/91fe2974ee854f7bb7cde5ffefe771e0d0057cec))


### Chores

* **dependencies:** update tmp to version 0.2.7 and uuid to version 11.1.1 in package.json; remove unused tmp and os-tmpdir modules from package-lock.json ([048d0ac](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/048d0ac05d7ff7ff27b95c85dba906823be875ca))
* **enterprise-next-datocms:** enhance code generation configuration by adding scalar mappings and fixing import paths in generated TypeScript files; update package dependencies and scripts for improved functionality ([64a8543](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/64a8543c3e803c9dd6007c124a05dadf0e3689a2))
* **enterprise-next-datocms:** update dependencies in package.json and package-lock.json ([208f411](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/208f4110377f5086826585ebf02f39f97a4277ae))
* **enterprise-next-datocms:** update dependencies in package.json and package-lock.json, including @graphql-codegen/typescript-operations to version 6.1.2 and various Babel packages to version 7.29.7 ([5e33a69](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/5e33a69559459e494cb1f086e668cffd582c97bb))
* **env:** organize sections and add comments for SEO, DatoCMS, CI/CD, and Security configurations in .env.example ([2ce0e75](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/2ce0e75d3d975ac89d87b2e28deda622bad474a6))
* **env:** organize sections and add comments for SEO, DatoCMS, CI/CD, and Security configurations in .env.example ([eca8911](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/eca89113855482174d8bc893c851b4a0dab141dd))
* **husky:** add husky and lint-staged for pre-commit and pre-push hooks ([6d5fe38](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/6d5fe38af3bb33a52b8fe46f3108ae9af3b1de07))
* **husky:** add husky and lint-staged for pre-commit and pre-push hooks; update package dependencies in package.json and package-lock.json ([e8d4c4c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/e8d4c4c661a77d33d931752f7d59034130fc90eb))
* **playwright:** add Playwright for end-to-end testing ([aa910dd](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/aa910dd6e58ec84a58fe7daea4d4e459848f04de))
* **playwright:** add Playwright for end-to-end testing; update .gitignore to exclude test results and reports; enhance documentation with E2E testing instructions and CI workflow updates ([eeb7ede](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/eeb7ede820f8aaaba029a3a41ffe3e75d70b6e8d))
* **scripts:** add standalone server script to package.json and update Playwright configuration to use it; enhance smoke test for contact page honeypot accessibility ([765709c](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/765709c64597d4b521233bc2dabc2e10588c60c6))
* **security:** update security audit scripts to omit devDependencies for production checks; add new script for full audit including devDependencies; enhance documentation for clarity on audit processes ([63b7d61](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/63b7d61910fbabf6780b5cef7ba10237856fc075))
* **workflows:** include 'develop' branch in push and pull request triggers ([9976f93](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/9976f93583c1d54ff02fc793ec7d0c21dc144930))
* **workflows:** update CI, E2E, Lighthouse, and Security workflows to include 'develop' branch in push and pull request triggers ([d2fe140](https://github.com/ezequiel-da-silva/enterprise-next-datocms/commit/d2fe140ed271ce4fd6f87a7ecad5acfc5b00c08d))
