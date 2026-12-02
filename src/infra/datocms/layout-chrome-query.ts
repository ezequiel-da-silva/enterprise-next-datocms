import {
  NAVIGATION_SELECTION,
  NAVIGATION_SELECTION_WITHOUT_CATEGORY_IMAGE,
} from "@/infra/datocms/navigation-query";
import { SITE_SEO_SELECTION } from "@/infra/datocms/queries";

/**
 * Chrome do layout: navigation + SEO global (`_site`).
 * `global_setting` fica numa query à parte para um campo em falta no ambiente
 * (ex.: `collections_page` ainda não promovido) não derrubar o header.
 * Content Link: `contentLink: v1` só em draft no fetch.
 */
export const GET_LAYOUT_CHROME = /* GraphQL */ `
  query GetLayoutChrome($locale: SiteLocale!) {
    navigation(locale: $locale, fallbackLocales: [en, pt_BR, es]) {
      ${NAVIGATION_SELECTION}
    }
    _site {
      ${SITE_SEO_SELECTION}
    }
  }
`;

/** Fallback quando `nav_mega_menu_category.image` ainda não existe no ambiente DatoCMS. */
export const GET_LAYOUT_CHROME_WITHOUT_CATEGORY_IMAGE = /* GraphQL */ `
  query GetLayoutChromeWithoutCategoryImage($locale: SiteLocale!) {
    navigation(locale: $locale, fallbackLocales: [en, pt_BR, es]) {
      ${NAVIGATION_SELECTION_WITHOUT_CATEGORY_IMAGE}
    }
    _site {
      ${SITE_SEO_SELECTION}
    }
  }
`;
