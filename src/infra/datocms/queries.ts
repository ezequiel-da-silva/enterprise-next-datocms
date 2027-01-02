/** Fragmento injetado em `SEARCH_SITE` — não é documento GraphQL válido isolado. */
const SEARCH_MATCH = `pattern: $q, regexp: false, caseSensitive: false`;

/**
 * Busca em Page (título), Post (título) e Author (nome) no locale atual.
 * O CDA não expõe `query` dentro de `PageModelFilter` — usa-se `matches` em campos string.
 */
export const SEARCH_SITE = /* GraphQL */ `
  query SearchSite($q: String!, $locale: SiteLocale!) {
    pages: allPages(
      locale: $locale
      first: 15
      filter: {
        OR: [{ title: { matches: { ${SEARCH_MATCH} } } }, { slug: { eq: $q } }]
      }
      orderBy: _updatedAt_DESC
    ) {
      id
      title
      slug
    }
    posts: allPosts(
      locale: $locale
      first: 12
      filter: {
        OR: [{ postTitle: { matches: { ${SEARCH_MATCH} } } }, { postSlug: { eq: $q } }]
      }
      orderBy: _updatedAt_DESC
    ) {
      id
      postTitle
      postSlug
    }
    authors: allAuthors(
      locale: $locale
      first: 10
      filter: {
        OR: [{ authorName: { matches: { ${SEARCH_MATCH} } } }, { authorSlug: { eq: $q } }]
      }
      orderBy: _updatedAt_DESC
    ) {
      id
      authorName
      authorSlug
    }
  }
`;

/** Slugs e `_updatedAt` para sitemap (páginas CMS, posts e autores por locale). */
export const SITEMAP_SOURCES = /* GraphQL */ `
  query SitemapSources {
    pagesEn: allPages(locale: en, first: 200, orderBy: _updatedAt_DESC) {
      id
      slug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allSlugLocales {
        locale
        value
      }
    }
    pagesPtBR: allPages(locale: pt_BR, first: 200, orderBy: _updatedAt_DESC) {
      id
      slug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allSlugLocales {
        locale
        value
      }
    }
    pagesEs: allPages(locale: es, first: 200, orderBy: _updatedAt_DESC) {
      id
      slug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allSlugLocales {
        locale
        value
      }
    }
    postsEn: allPosts(locale: en, first: 200, orderBy: _updatedAt_DESC) {
      id
      postSlug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allPostSlugLocales {
        locale
        value
      }
    }
    postsPtBR: allPosts(locale: pt_BR, first: 200, orderBy: _updatedAt_DESC) {
      id
      postSlug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allPostSlugLocales {
        locale
        value
      }
    }
    postsEs: allPosts(locale: es, first: 200, orderBy: _updatedAt_DESC) {
      id
      postSlug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allPostSlugLocales {
        locale
        value
      }
    }
    authorsEn: allAuthors(locale: en, first: 100, orderBy: _updatedAt_DESC) {
      id
      authorSlug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allAuthorSlugLocales {
        locale
        value
      }
    }
    authorsPtBR: allAuthors(locale: pt_BR, first: 100, orderBy: _updatedAt_DESC) {
      id
      authorSlug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allAuthorSlugLocales {
        locale
        value
      }
    }
    authorsEs: allAuthors(locale: es, first: 100, orderBy: _updatedAt_DESC) {
      id
      authorSlug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allAuthorSlugLocales {
        locale
        value
      }
    }
    categoriesEn: allCategories(locale: en, first: 200, orderBy: _updatedAt_DESC) {
      id
      categorySlug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allCategorySlugLocales {
        locale
        value
      }
    }
    categoriesPtBR: allCategories(locale: pt_BR, first: 200, orderBy: _updatedAt_DESC) {
      id
      categorySlug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allCategorySlugLocales {
        locale
        value
      }
    }
    categoriesEs: allCategories(locale: es, first: 200, orderBy: _updatedAt_DESC) {
      id
      categorySlug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
      _allCategorySlugLocales {
        locale
        value
      }
    }
  }
`;

export const HOME_HIGHLIGHT = /* GraphQL */ `
  query HomeHighlight {
    _site {
      locales
    }
  }
`;

const FILE_ASSET_FIELDS = `
    url
    alt
    width
    height
    blurUpThumb
`;

const IMAGE_BLOCK_RESPONSIVE = `
  id
  asset {
    ${FILE_ASSET_FIELDS}
  }
  assetDesktop {
    ${FILE_ASSET_FIELDS}
  }
`;

/** Hero Image (`hero_image_block`): mobile 4:5/1:1 + desktop 16:9. */
const HERO_IMAGE_BLOCK_FIELDS = `
  __typename
  ... on HeroImageBlockRecord {
    id
    assetMobile {
      ${FILE_ASSET_FIELDS}
    }
    assetDesktop {
      ${FILE_ASSET_FIELDS}
    }
  }
`;

/** Card Image (`card_image_block`): mobile + desktop, 4:3–16:9. */
const CARD_IMAGE_BLOCK_FIELDS = `
  __typename
  ... on CardImageBlockRecord {
    id
    assetMobile {
      ${FILE_ASSET_FIELDS}
    }
    assetDesktop {
      ${FILE_ASSET_FIELDS}
    }
  }
`;

/** Banner Image (`banner_image_block`): mobile + desktop, 21:9–3:1. */
const BANNER_IMAGE_BLOCK_FIELDS = `
  __typename
  ... on BannerImageBlockRecord {
    id
    assetMobile {
      ${FILE_ASSET_FIELDS}
    }
    assetDesktop {
      ${FILE_ASSET_FIELDS}
    }
  }
`;

const CAROUSEL_SETTING_FIELDS = `
  __typename
  id
  autoplay
  autoplayInterval
  showArrows
  showDots
  loop
`;

/** Text header — bloco `text_header` aninhado (`textHeaderSection`). @see fragments/text-header.graphql */
const TEXT_HEADER_FIELDS = `
  __typename
  id
  title
  hasDescription
  description
  hasSectionId
  sectionId
`;

/** Blocos de média no ST (sem Feature GRID aninhado — evita recursão GraphQL). */
const ST_BLOCKS_MEDIA_ONLY = `
  __typename
  ... on RecordInterface {
    id
  }
  ... on ImageBlockRecord {
    ${IMAGE_BLOCK_RESPONSIVE}
  }
  ... on ImageGalleryBlockRecord {
    id
    assets {
      url
      alt
      width
      height
      blurUpThumb
    }
  }
  ... on VideoBlockRecord {
    id
    # O CDA exige o header X-Base-Editing-Url para resolver _editingUrl: pedir só em draft.
    _editingUrl @include(if: $withEditingUrl)
    asset {
      url
      title
      width
      height
      # O Dato bloqueia a URL bruta ("Serving raw videos is disabled"): usar Mux.
      video {
        muxPlaybackId
        streamingUrl
        mp4Url(res: high)
        # width limitado: o poster nativo (ex. 2732px) desperdiça bytes e atrasa o CLS.
        thumbnailUrl(width: 640)
        width
        height
        duration
      }
    }
    # CMS follow-up: add file field "captions" on video_block, then query captions { url title }
  }
`;

/** FAQ group — bloco AEO; campos alinhados ao schema Dato (`FaqGroupRecord`). */
const FAQ_GROUP_BLOCK = `
  ... on FaqGroupRecord {
    id
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    advancedOptions
    accordionMode
    openFirstItem
    enableFaqSchema
    headerAlignment
    questions {
      id
      question {
        value
      }
      answer {
        value
      }
    }
  }
`;

/** Posts e ST aninhados (hero subtitle, etc.): só média. */
const STRUCTURED_TEXT_BLOCKS = ST_BLOCKS_MEDIA_ONLY;

const LINK_HERO_CTA_FIELDS = `
  __typename
  id
  ctaLabel
  typeContent
  externalLink
  openInNewTab
  ctaLinkAria
  internalLinkPage {
    __typename
    slug
  }
  internalLinkPost {
    __typename
    postSlug
  }
  internalLinkCategory {
    __typename
    categorySlug
  }
  internalLinkAuthor {
    __typename
    authorSlug
  }
  internalLinkProduct {
    __typename
    shopifyHandle
    title
  }
  internalLinkCollection {
    __typename
    shopifyHandle
    title
  }
`;

/** CTA Banner — bloco de chamada para ação (`CtaBannerRecord`). */
const CTA_BANNER_BLOCK = `
  ... on CtaBannerRecord {
    id
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    hasEyebrow
    eyebrow
    advancedOptions
    variant
    bgTheme
    hasImage
    buttons {
      ${LINK_HERO_CTA_FIELDS}
    }
    imageBanner {
      ${BANNER_IMAGE_BLOCK_FIELDS}
    }
  }
`;

/**
 * Links do Structured Text em Text section / search / contact intro (modular content da Page).
 * No schema CDA destes campos, `links` é só `PageRecord` — não espalhar `ProductPageRecord`
 * aqui (quebra `PAGE_BY_SLUG` inteiro → 404 em todas as páginas CMS).
 */
const ST_RECORD_LINKS_PAGE_ST = `
  __typename
  ... on PageRecord {
    id
    title
    slug
  }
`;

/**
 * Links do Structured Text em **Post.postContent**.
 * Allowlist CMA: `page` + `product_page` (`scripts/allow-product-in-blog-st.ts`).
 */
const ST_RECORD_LINKS_POST_ST = `
  __typename
  ... on PageRecord {
    id
    title
    slug
  }
  ... on ProductPageRecord {
    id
    title
    shopifyHandle
    profile
    flex
    badge
    _editingUrl @include(if: $withEditingUrl)
  }
`;

/** ST de bio/descrição (Author, Category): `links` / `blocks` são escalares (IDs), como em `GET_GLOBAL_SETTINGS`. */
const STRUCTURED_TEXT_SCALAR_FIELDS = `
  value
  links
  blocks
  inlineBlocks
`;

/** Logo GRID — grelha / marquee de logos (`LogoGridRecord`). @see fragments/logo-grid.graphql */
const LOGO_GRID_BLOCK = `
  ... on LogoGridRecord {
    id
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    grayscale
    layoutStyle
    logos {
      __typename
      ... on ImageBlockRecord {
        ${IMAGE_BLOCK_RESPONSIVE}
      }
    }
  }
`;

/** Tabs Section — abas de conteúdo (`TabsSectionRecord`). @see fragments/tabs-section.graphql */
const TABS_SECTION_BLOCK = `
  ... on TabsSectionRecord {
    id
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    tabs {
      __typename
      ... on TabItemRecord {
        id
        labelTab
        title
        hasDescription
        description
        hasLink
        hasImage
        ctaLink {
          ... on LinkRecord {
            ${LINK_HERO_CTA_FIELDS}
          }
        }
        mediaImage {
          ${CARD_IMAGE_BLOCK_FIELDS}
        }
      }
    }
  }
`;

/** Feature GRID — carrossel de cards (`FeatureGridRecord`). @see fragments/feature-grid.graphql */
const FEATURE_GRID_BLOCK = `
  ... on FeatureGridRecord {
    id
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    advancedOptions
    variant
    carouselOptions {
      ${CAROUSEL_SETTING_FIELDS}
    }
    itemsFeatureGrid {
      __typename
      ... on CardRecord {
        id
        cardSource
        sourceProduct {
          shopifyHandle
          title
        }
        sourceCollection {
          shopifyHandle
          title
        }
        titleCard
        hasIcon
        iconCard
        hasDescription
        descriptionCard
        hasImage
        imageCard {
          ${CARD_IMAGE_BLOCK_FIELDS}
        }
        hasLink
        linkCard {
          ${LINK_HERO_CTA_FIELDS}
        }
      }
    }
  }
`;

/** Steps Section — timeline de etapas (`StepsSectionRecord`). @see fragments/steps-section.graphql */
const STEPS_SECTION_BLOCK = `
  ... on StepsSectionRecord {
    id
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    steps {
      __typename
      ... on StepCardRecord {
        id
        title
        hasDescription
        description
        hasImage
        mediaImage {
          ${CARD_IMAGE_BLOCK_FIELDS}
        }
      }
    }
  }
`;

/** Campos Author no card da Team Section (e alinhados ao perfil). @see fragments/author.graphql */
const AUTHOR_CARD_FIELDS = `
  id
  authorName
  authorSlug
  authorRole
  avatarBio {
    ${IMAGE_BLOCK_RESPONSIVE}
  }
  authorSocialLinks {
    id
    plataforma
    url
    image {
      url
      alt
      width
      height
    }
    openInNewTab
    linkAria
  }
`;

/** Team Section — membros (links para Author). @see fragments/team-section.graphql */
const TEAM_SECTION_BLOCK = `
  ... on TeamSectionRecord {
    id
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    members {
      ${AUTHOR_CARD_FIELDS}
    }
  }
`;

const POST_CARD_FIELDS = `
  id
  _firstPublishedAt
  _updatedAt
  postTitle
  postSlug
  excerpt
  postAuthor {
    authorName
  }
  postCategory {
    id
    categoryName
    categorySlug
    categoryColor {
      hex
    }
  }
  coverImage {
    ${CARD_IMAGE_BLOCK_FIELDS}
  }
`;

/** Listagem Blog/Shopify (`ContentListingSectionRecord`). */
const CONTENT_LISTING_SECTION_BLOCK = `
  ... on ContentListingSectionRecord {
    id
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    listingConfig {
      __typename
      ... on BlogListingConfigRecord {
        id
        fetchMode
        filterDisplay
        allCategoriesLabel
        showSortTabs
        selectedCategories {
          id
          categoryName
          categorySlug
          categoryColor {
            hex
          }
        }
        manualPosts {
          ${POST_CARD_FIELDS}
        }
      }
      ... on ShopifyListingConfigRecord {
        id
        fetchMode
        collectionFilter
        sourceCollection {
          shopifyHandle
        }
        selectedProducts {
          title
          shopifyHandle
        }
      }
    }
    hasLimit
    limit
    displayType
    initialCount
    loadMoreStep
    loadMoreLabel
    carouselOptions {
      ${CAROUSEL_SETTING_FIELDS}
    }
  }
`;

/** Stats Section — métricas (`StatsSectionRecord`). @see fragments/stats-section.graphql */
const STATS_SECTION_BLOCK = `
  ... on StatsSectionRecord {
    id
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    stats {
      __typename
      ... on StatCardRecord {
        id
        value
        label
        hasDescription
        description
      }
    }
  }
`;

/** Pricing Section — tabela de planos (`PricingSectionRecord`). @see fragments/pricing-section.graphql */
const PRICING_SECTION_BLOCK = `
  ... on PricingSectionRecord {
    id
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    plans {
      __typename
      ... on PricingCardRecord {
        id
        name
        hasDescription
        description
        priceType
        currency
        amount
        billingPeriod
        isPopular
        features
        hasButton
        ctaButton {
          ${LINK_HERO_CTA_FIELDS}
        }
      }
    }
  }
`;

/** Reviews Section — depoimentos (`ReviewsSectionRecord`). @see fragments/reviews-section.graphql */
const REVIEWS_SECTION_BLOCK = `
  ... on ReviewsSectionRecord {
    id
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    allowSubmissions
    reviews {
      id
      authorName
      rating
      comment
      authorAvatar {
        url
        alt
        width
        height
      }
    }
  }
`;

/** Text section — prosa Structured Text no Modular Content da Page. @see fragments/text-section.graphql */
const TEXT_SECTION_BLOCK = `
  ... on TextSectionRecord {
    id
    hasTextHeader
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    body {
      value
      links {
        ${ST_RECORD_LINKS_PAGE_ST}
      }
      blocks {
        ${ST_BLOCKS_MEDIA_ONLY}
      }
      inlineBlocks
    }
  }
`;

/** Search section — copy CMS; o widget GET ?q= e SEARCH_SITE ficam no Next. @see fragments/search-section.graphql */
const SEARCH_SECTION_BLOCK = `
  ... on SearchSectionRecord {
    id
    hasTextHeader
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    intro {
      value
      links {
        ${ST_RECORD_LINKS_PAGE_ST}
      }
      blocks
      inlineBlocks
    }
    placeholder
    submitLabel
    emptyHint
    noResults
  }
`;

/** Contact form section — copy CMS; o formulário fica no Next. @see fragments/contact-form-section.graphql */
const CONTACT_FORM_SECTION_BLOCK = `
  ... on ContactFormSectionRecord {
    id
    hasTextHeader
    textHeaderSection {
      ${TEXT_HEADER_FIELDS}
    }
    intro {
      value
      links {
        ${ST_RECORD_LINKS_PAGE_ST}
      }
      blocks
      inlineBlocks
    }
    successMessage
    privacyNote
  }
`;

/**
 * Modular Content **Page.contentPage**: secções de landing.
 * Image / Gallery / Video no Post e no corpo da Text section (`ST_BLOCKS_MEDIA_ONLY`).
 */
const PAGE_CONTENT_BLOCKS = `
  __typename
  ... on RecordInterface {
    id
  }
  ${FAQ_GROUP_BLOCK}
  ${CTA_BANNER_BLOCK}
  ${LOGO_GRID_BLOCK}
  ${REVIEWS_SECTION_BLOCK}
  ${PRICING_SECTION_BLOCK}
  ${STATS_SECTION_BLOCK}
  ${STEPS_SECTION_BLOCK}
  ${TABS_SECTION_BLOCK}
  ${FEATURE_GRID_BLOCK}
  ${TEAM_SECTION_BLOCK}
  ${CONTENT_LISTING_SECTION_BLOCK}
  ${TEXT_SECTION_BLOCK}
  ${CONTACT_FORM_SECTION_BLOCK}
  ${SEARCH_SECTION_BLOCK}
`;

const HERO_PAGE_FIELDS = `
      heroPage {
        __typename
        ... on HeroSectionRecord {
          id
          layoutHero
          titleHero
          subtitleHero {
            value
            blocks
            links
            inlineBlocks
          }
          showButton
          buttonHero {
            ${LINK_HERO_CTA_FIELDS}
          }
          showImageHero
          imageHero {
            ${HERO_IMAGE_BLOCK_FIELDS}
          }
          showImageOverlay
          imageOverlay {
            ${HERO_IMAGE_BLOCK_FIELDS}
          }
        }
      }
`;

/**
 * Page por slug.
 *
 * - Corpo: Modular Content `contentPage` (lista de secções).
 * - Hero da página vem do campo modular `heroPage` (bloco **Hero section**), não do contentor de secções.
 * - `subtitleHero` no modelo Hero deste projeto expõe `blocks`/`links`/`inlineBlocks` como listas de **strings**
 *   (IDs), não unions de blocos — não abrir sub-seleção GraphQL nesses campos.
 */
export const PAGE_BY_SLUG = /* GraphQL */ `
  query PageBySlug($slug: String!, $locale: SiteLocale!, $withEditingUrl: Boolean!) {
    page(locale: $locale, fallbackLocales: [en, pt_BR, es], filter: { slug: { eq: $slug } }) {
      id
      title
      slug
      ${HERO_PAGE_FIELDS}
      contentPage {
        ${PAGE_CONTENT_BLOCKS}
      }
      seoSettingsSocial {
        title
        description
        twitterCard
        noIndex
        image {
          url
          alt
          width
          height
        }
      }
      _seoMetaTags {
        tag
        attributes
        content
      }
      _allSlugLocales {
        locale
        value
      }
    }
    _site {
      faviconMetaTags {
        tag
        attributes
        content
      }
    }
  }
`;

const SEO_SETTINGS_SOCIAL = `
  title
  description
  twitterCard
  noIndex
  image {
    url
    alt
    width
    height
  }
`;

const SEO_META_TAGS = `
  tag
  attributes
  content
`;

/** Listagem de posts (cartão) para o índice do blog. */
export const GET_ALL_POSTS = /* GraphQL */ `
  query GetAllPosts($locale: SiteLocale!) {
    allPosts(locale: $locale, orderBy: _firstPublishedAt_DESC, first: 100) {
      ${POST_CARD_FIELDS}
    }
    _site {
      faviconMetaTags {
        ${SEO_META_TAGS}
      }
    }
  }
`;

/** Categorias para chips da listagem Blog (`listingConfig.filterDisplay=all`). */
export const GET_ALL_CATEGORIES = /* GraphQL */ `
  query GetAllCategories($locale: SiteLocale!) {
    allCategories(locale: $locale, orderBy: categoryName_ASC, first: 100) {
      id
      categoryName
      categorySlug
      categoryColor {
        hex
      }
    }
  }
`;

/** Artigo completo + SEO + autor (para `AuthorSection`). */
export const GET_POST_BY_SLUG = /* GraphQL */ `
  query GetPostBySlug($locale: SiteLocale!, $slug: String!, $withEditingUrl: Boolean!) {
    post(locale: $locale, filter: { postSlug: { eq: $slug } }) {
      id
      _firstPublishedAt
      _updatedAt
      postTitle
      postSlug
      excerpt
      postCategory {
        id
        categoryName
        categorySlug
        categoryColor {
          hex
        }
      }
      postContent {
        value
        links {
          ${ST_RECORD_LINKS_POST_ST}
        }
        blocks {
          ${STRUCTURED_TEXT_BLOCKS}
        }
        inlineBlocks
      }
      coverImage {
        ${CARD_IMAGE_BLOCK_FIELDS}
      }
      postAuthor {
        id
        authorName
        authorSlug
        authorRole
        authorBio {
          ${STRUCTURED_TEXT_SCALAR_FIELDS}
        }
        avatarBio {
          ${IMAGE_BLOCK_RESPONSIVE}
        }
        authorSocialLinks {
          id
          plataforma
          url
          image {
            url
            alt
            width
            height
          }
          openInNewTab
          linkAria
        }
      }
      seoSettingsSocial {
        ${SEO_SETTINGS_SOCIAL}
      }
      _seoMetaTags {
        ${SEO_META_TAGS}
      }
      _allPostSlugLocales {
        locale
        value
      }
    }
    _site {
      faviconMetaTags {
        ${SEO_META_TAGS}
      }
    }
  }
`;

/** Perfil do autor (metadados + bio). Os artigos são pedidos em `GET_POSTS_BY_AUTHOR`. */
export const GET_AUTHOR_BY_SLUG = /* GraphQL */ `
  query GetAuthorBySlug($locale: SiteLocale!, $slug: String!) {
    author(locale: $locale, filter: { authorSlug: { eq: $slug } }) {
      id
      authorName
      authorSlug
      authorRole
      authorBio {
        ${STRUCTURED_TEXT_SCALAR_FIELDS}
      }
      avatarBio {
        ${IMAGE_BLOCK_RESPONSIVE}
      }
      authorSocialLinks {
        id
        plataforma
        url
        image {
          url
          alt
          width
          height
        }
        openInNewTab
        linkAria
      }
      seoSettingsSocial {
        ${SEO_SETTINGS_SOCIAL}
      }
      _seoMetaTags {
        ${SEO_META_TAGS}
      }
      _allAuthorSlugLocales {
        locale
        value
      }
    }
    _site {
      faviconMetaTags {
        ${SEO_META_TAGS}
      }
    }
  }
`;

export const GET_POSTS_BY_AUTHOR = /* GraphQL */ `
  query GetPostsByAuthor($locale: SiteLocale!, $authorId: ItemId!) {
    allPosts(
      locale: $locale
      filter: { postAuthor: { eq: $authorId } }
      orderBy: _firstPublishedAt_DESC
      first: 100
    ) {
      ${POST_CARD_FIELDS}
    }
  }
`;

/** Resolve a categoria visível no locale atual (slug localizado). */
export const GET_CATEGORY_BY_SLUG = /* GraphQL */ `
  query GetCategoryBySlug($locale: SiteLocale!, $slug: String!) {
    category(locale: $locale, filter: { categorySlug: { eq: $slug } }) {
      id
      categoryName
      categorySlug
      categoryDescription {
        ${STRUCTURED_TEXT_SCALAR_FIELDS}
      }
      categoryColor {
        hex
      }
      categoryIcon {
        url
        alt
        width
        height
        blurUpThumb
      }
      seoSettingsSocial {
        ${SEO_SETTINGS_SOCIAL}
      }
      _seoMetaTags {
        ${SEO_META_TAGS}
      }
      _allCategorySlugLocales {
        locale
        value
      }
    }
    _site {
      faviconMetaTags {
        ${SEO_META_TAGS}
      }
    }
  }
`;

/** Posts filtrados por categoria (usa o `id` devolvido por `GET_CATEGORY_BY_SLUG`). */
export const GET_POSTS_BY_CATEGORY = /* GraphQL */ `
  query GetPostsByCategory($locale: SiteLocale!, $categoryId: ItemId!) {
    allPosts(
      locale: $locale
      filter: { postCategory: { anyIn: [$categoryId] } }
      orderBy: _firstPublishedAt_DESC
      first: 100
    ) {
      ${POST_CARD_FIELDS}
    }
  }
`;

/**
 * Preferências de SEO do projecto (`_site.globalSeo`).
 */
export const SITE_SEO_SELECTION = `
      globalSeo(locale: $locale, fallbackLocales: [en, pt_BR, es]) {
        siteName
        titleSuffix
        facebookPageUrl
        twitterAccount
        fallbackSeo {
          title
          description
          image {
            url
            alt
            width
            height
          }
        }
      }
`;

export const GET_SITE_SEO = /* GraphQL */ `
  query GetSiteSeo($locale: SiteLocale!) {
    _site {
      ${SITE_SEO_SELECTION}
    }
  }
`;

/**
 * Single instance `global_setting` — 404 (título, structured text, bloco Image).
 * Em `description404`, `blocks`/`links`/`inlineBlocks` no CDA são escalares (IDs), não unions
 * como em campos ST escalares (bio, 404); pedir subcampos em `links`/`blocks` invalida a query.
 */
const GLOBAL_SETTING_PAGE_REF = `
        id
        title
        slug
`;

export const GLOBAL_SETTING_SELECTION = `
      title404
      description404 {
        value
        blocks
        links
        inlineBlocks
      }
      image404 {
        ${IMAGE_BLOCK_RESPONSIVE}
      }
      blogPage {
        ${GLOBAL_SETTING_PAGE_REF}
      }
      contactPage {
        ${GLOBAL_SETTING_PAGE_REF}
      }
      searchPage {
        ${GLOBAL_SETTING_PAGE_REF}
      }
      productsPage {
        ${GLOBAL_SETTING_PAGE_REF}
      }
      collectionsPage {
        ${GLOBAL_SETTING_PAGE_REF}
      }
      legalName
      taxId
      address
      supportEmail
      supportPhone
      sameAs
`;

export const GET_GLOBAL_SETTINGS = /* GraphQL */ `
  query GetGlobalSettings($locale: SiteLocale!) {
    globalSetting(locale: $locale, fallbackLocales: [en, pt_BR, es]) {
      ${GLOBAL_SETTING_SELECTION}
    }
  }
`;

/**
 * Page escolhida como índice editorial do blog. Consulta separada para que a
 * aplicação continue com fallback `/blog` antes de a migration ser aplicada.
 */
export const GET_BLOG_INDEX_PAGE = /* GraphQL */ `
  query GetBlogIndexPage($locale: SiteLocale!) {
    globalSetting(locale: $locale, fallbackLocales: [en, pt_BR, es]) {
      blogPage {
        id
        title
        slug
      }
    }
  }
`;

/**
 * Page escolhida como contacto. Consulta separada para fallback `/contato`
 * enquanto a migration ainda não existir no ambiente.
 */
export const GET_CONTACT_PAGE = /* GraphQL */ `
  query GetContactPage($locale: SiteLocale!) {
    globalSetting(locale: $locale, fallbackLocales: [en, pt_BR, es]) {
      contactPage {
        id
        title
        slug
      }
    }
  }
`;

/**
 * Page escolhida como busca. Consulta separada para fallback `/{locale}/busca`
 * enquanto a migration ainda não existir no ambiente.
 */
export const GET_SEARCH_PAGE = /* GraphQL */ `
  query GetSearchPage($locale: SiteLocale!) {
    globalSetting(locale: $locale, fallbackLocales: [en, pt_BR, es]) {
      searchPage {
        id
        title
        slug
      }
    }
  }
`;

/**
 * Page escolhida como catálogo. Consulta separada para fallback `/{locale}/products`
 * enquanto a migration ainda não existir no ambiente.
 */
export const GET_PRODUCTS_INDEX_PAGE = /* GraphQL */ `
  query GetProductsIndexPage($locale: SiteLocale!) {
    globalSetting(locale: $locale, fallbackLocales: [en, pt_BR, es]) {
      productsPage {
        id
        title
        slug
      }
    }
  }
`;

export const GET_COLLECTIONS_INDEX_PAGE = /* GraphQL */ `
  query GetCollectionsIndexPage($locale: SiteLocale!) {
    globalSetting(locale: $locale, fallbackLocales: [en, pt_BR, es]) {
      collectionsPage {
        id
        title
        slug
      }
    }
  }
`;

/** Slugs de categorias por locale (pré-renderização). */
export const LIST_CATEGORY_SLUGS = /* GraphQL */ `
  query ListCategorySlugs($locale: SiteLocale!) {
    allCategories(locale: $locale, first: 200) {
      categorySlug
    }
  }
`;

/** Slugs de autores por locale (pré-renderização). */
export const LIST_AUTHOR_SLUGS = /* GraphQL */ `
  query ListAuthorSlugs($locale: SiteLocale!) {
    allAuthors(locale: $locale, first: 200) {
      authorSlug
    }
  }
`;

export const LEGAL_PAGE_BY_SLUG = /* GraphQL */ `
  query LegalPageBySlug($slug: String!, $locale: SiteLocale!) {
    legalPage(locale: $locale, fallbackLocales: [en, pt_BR, es], filter: { slug: { eq: $slug } }) {
      id
      title
      slug
      content {
        value
        links {
          __typename
          ... on PageRecord {
            id
            title
            slug
          }
          ... on LegalPageRecord {
            id
            title
            slug
          }
        }
        blocks
        inlineBlocks
      }
      seoSettingsSocial {
        ${SEO_SETTINGS_SOCIAL}
      }
      _seoMetaTags {
        ${SEO_META_TAGS}
      }
    }
    _site {
      faviconMetaTags {
        ${SEO_META_TAGS}
      }
    }
  }
`;

export const LIST_LEGAL_PAGE_SLUGS = /* GraphQL */ `
  query ListLegalPageSlugs {
    allLegalPages(locale: en, fallbackLocales: [en, pt_BR, es], first: 50, orderBy: _updatedAt_DESC) {
      slug
      _updatedAt
      seoSettingsSocial {
        noIndex
      }
    }
  }
`;

/** Consulta isolada: em ambientes sem o modelo `legal_page` a SEARCH_SITE continua a funcionar. */
export const SEARCH_LEGAL_PAGES = /* GraphQL */ `
  query SearchLegalPages($q: String!, $locale: SiteLocale!) {
    allLegalPages(
      locale: $locale
      first: 10
      filter: {
        OR: [{ title: { matches: { ${SEARCH_MATCH} } } }, { slug: { eq: $q } }]
      }
      orderBy: _updatedAt_DESC
    ) {
      id
      title
      slug
    }
  }
`;

/** Consulta isolada: em ambientes sem `product_page` / `collection_page` a SEARCH_SITE continua a funcionar. */
export const SEARCH_CATALOG = /* GraphQL */ `
  query SearchCatalog($q: String!, $locale: SiteLocale!) {
    products: allProductPages(
      locale: $locale
      first: 10
      filter: {
        OR: [{ title: { matches: { ${SEARCH_MATCH} } } }, { shopifyHandle: { eq: $q } }]
      }
      orderBy: _updatedAt_DESC
    ) {
      id
      title
      shopifyHandle
    }
    collections: allCollectionPages(
      locale: $locale
      first: 10
      filter: {
        OR: [{ title: { matches: { ${SEARCH_MATCH} } } }, { shopifyHandle: { eq: $q } }]
      }
      orderBy: _updatedAt_DESC
    ) {
      id
      title
      shopifyHandle
    }
  }
`;

/**
 * Índice editorial por locale (sem `$q`) para cache ISR de 24h + filtragem em memória.
 * Evita 1–3 chamadas CDA por keystroke na busca do header e na página `/search`.
 */
export const SEARCH_EDITORIAL_INDEX = /* GraphQL */ `
  query SearchEditorialIndex($locale: SiteLocale!) {
    pages: allPages(locale: $locale, first: 100, orderBy: _updatedAt_DESC) {
      id
      title
      slug
    }
    posts: allPosts(locale: $locale, first: 100, orderBy: _updatedAt_DESC) {
      id
      postTitle
      postSlug
    }
    authors: allAuthors(locale: $locale, first: 100, orderBy: _updatedAt_DESC) {
      id
      authorName
      authorSlug
    }
  }
`;

/** Índice isolado de páginas legais por locale (degrada se `legal_page` não existir). */
export const SEARCH_LEGAL_INDEX = /* GraphQL */ `
  query SearchLegalIndex($locale: SiteLocale!) {
    allLegalPages(locale: $locale, first: 100, orderBy: _updatedAt_DESC) {
      id
      title
      slug
    }
  }
`;

/** Índice isolado de coleções DatoCMS por locale para cache ISR de 24h + filtragem em memória. */
export const SEARCH_COLLECTIONS_INDEX = /* GraphQL */ `
  query SearchCollectionsIndex($locale: SiteLocale!) {
    collections: allCollectionPages(locale: $locale, first: 100, orderBy: _updatedAt_DESC) {
      id
      title
      shopifyHandle
    }
  }
`;

export const PRODUCT_PAGE_BY_HANDLE = /* GraphQL */ `
  query ProductPageByHandle($handle: String!, $locale: SiteLocale!, $withEditingUrl: Boolean!) {
    productPage(
      locale: $locale
      fallbackLocales: [en, pt_BR, es]
      filter: { shopifyHandle: { eq: $handle } }
    ) {
      id
      title
      description
      profile
      flex
      terrain
      riderLevel
      coreMaterial
      badge
      baseImage {
        url
        alt
        width
        height
      }
      sizeChart
      reviews {
        id
        authorName
        rating
        title
        comment
        verifiedRider
        date
        media {
          id
          url
          alt
          width
          height
        }
        _editingUrl @include(if: $withEditingUrl)
      }
      questions {
        id
        question
        answer
        _editingUrl @include(if: $withEditingUrl)
      }
      seo {
        ${SEO_SETTINGS_SOCIAL}
      }
      shopifyHandle
      shopifyProductId
      _editingUrl @include(if: $withEditingUrl)
      _seoMetaTags {
        ${SEO_META_TAGS}
      }
    }
    _site {
      faviconMetaTags {
        ${SEO_META_TAGS}
      }
    }
  }
`;

export const LIST_PRODUCT_HANDLES = /* GraphQL */ `
  query ListProductHandles {
    allProductPages(first: 200, orderBy: _updatedAt_DESC) {
      shopifyHandle
      shopifyStatus
      _updatedAt
    }
  }
`;

export const LIST_PRODUCT_PAGES = /* GraphQL */ `
  query ListProductPages($locale: SiteLocale!) {
    allProductPages(locale: $locale, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      title
      shopifyHandle
      badge
      profile
      terrain
      riderLevel
      flex
      baseImage {
        url
        alt
        width
        height
      }
      reviews {
        rating
      }
    }
  }
`;

export const COLLECTION_PAGE_BY_HANDLE = /* GraphQL */ `
  query CollectionPageByHandle($handle: String!, $locale: SiteLocale!) {
    collectionPage(
      locale: $locale
      fallbackLocales: [en, pt_BR, es]
      filter: { shopifyHandle: { eq: $handle } }
    ) {
      id
      title
      description
      seo {
        ${SEO_SETTINGS_SOCIAL}
      }
      shopifyHandle
      shopifyCollectionId
      _seoMetaTags {
        ${SEO_META_TAGS}
      }
    }
    _site {
      faviconMetaTags {
        ${SEO_META_TAGS}
      }
    }
  }
`;

export const LIST_COLLECTION_HANDLES = /* GraphQL */ `
  query ListCollectionHandles {
    allCollectionPages(first: 200, orderBy: _updatedAt_DESC) {
      shopifyHandle
      _updatedAt
    }
  }
`;

export const LIST_COLLECTION_PAGES = /* GraphQL */ `
  query ListCollectionPages($locale: SiteLocale!) {
    allCollectionPages(locale: $locale, fallbackLocales: [en, pt_BR, es], first: 12, orderBy: _updatedAt_DESC) {
      title
      shopifyHandle
    }
  }
`;

const LLMS_PAGE_FIELDS = `
  title
  slug
  seoSettingsSocial {
    title
    description
    noIndex
  }
`;

const LLMS_CMS_PAGE_FIELDS = `
  ${LLMS_PAGE_FIELDS}
  heroPage {
    titleHero
  }
`;

const LLMS_COMMERCE_FIELDS = `
  title
  description
  shopifyHandle
  seo {
    noIndex
  }
`;

const LLMS_PRODUCT_FIELDS = `
  ${LLMS_COMMERCE_FIELDS}
  shopifyStatus
`;

/** Catálogo citável de /llms.txt. Um alias por locale; first: 200, o mesmo teto do sitemap. */
export const LLMS_CATALOG = /* GraphQL */ `
  query LlmsCatalog {
    pagesEn: allPages(locale: en, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_CMS_PAGE_FIELDS}
    }
    pagesPtBR: allPages(locale: pt_BR, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_CMS_PAGE_FIELDS}
    }
    pagesEs: allPages(locale: es, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_CMS_PAGE_FIELDS}
    }
    postsEn: allPosts(locale: en, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      postTitle
      postSlug
      excerpt
      seoSettingsSocial { noIndex }
    }
    postsPtBR: allPosts(locale: pt_BR, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      postTitle
      postSlug
      excerpt
      seoSettingsSocial { noIndex }
    }
    postsEs: allPosts(locale: es, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      postTitle
      postSlug
      excerpt
      seoSettingsSocial { noIndex }
    }
    productsEn: allProductPages(locale: en, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_PRODUCT_FIELDS}
    }
    productsPtBR: allProductPages(locale: pt_BR, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_PRODUCT_FIELDS}
    }
    productsEs: allProductPages(locale: es, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_PRODUCT_FIELDS}
    }
    collectionsEn: allCollectionPages(locale: en, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_COMMERCE_FIELDS}
    }
    collectionsPtBR: allCollectionPages(locale: pt_BR, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_COMMERCE_FIELDS}
    }
    collectionsEs: allCollectionPages(locale: es, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_COMMERCE_FIELDS}
    }
    legalEn: allLegalPages(locale: en, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_PAGE_FIELDS}
    }
    legalPtBR: allLegalPages(locale: pt_BR, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_PAGE_FIELDS}
    }
    legalEs: allLegalPages(locale: es, fallbackLocales: [en, pt_BR, es], first: 200, orderBy: _updatedAt_DESC) {
      ${LLMS_PAGE_FIELDS}
    }
  }
`;
