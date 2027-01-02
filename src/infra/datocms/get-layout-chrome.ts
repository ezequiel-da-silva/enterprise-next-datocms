import type { AppLocale } from "@/constants/i18n";
import { toDatoSiteLocale } from "@/constants/i18n";
import { cdaFetchCache } from "@/infra/datocms/cda-fetch-cache";
import { datocmsFetch, type DatocmsResponse } from "@/infra/datocms/client";
import {
  GET_LAYOUT_CHROME,
  GET_LAYOUT_CHROME_WITHOUT_CATEGORY_IMAGE,
} from "@/infra/datocms/layout-chrome-query";
import { logWarnThrottled } from "@/infra/observability/log-error";
import { DATOCMS_CACHE_TAGS } from "@/lib/datocms/revalidate-tags";
import type { GetNavigationQueryResult } from "@/infra/datocms/types-navigation";
import type { GetSiteSeoQueryResult } from "@/infra/datocms/types-site-seo";
import { cache } from "react";

export type LayoutChromeQueryResult = GetNavigationQueryResult & GetSiteSeoQueryResult;

export function isMissingCategoryImageFieldError(
  errors: ReadonlyArray<{ message: string }>,
): boolean {
  return errors.some(
    (err) =>
      /NavMegaMenuCategoryRecord/i.test(err.message) &&
      /image/i.test(err.message) &&
      /doesn'?t exist|Cannot query field/i.test(err.message),
  );
}

function chromeTags(locale: AppLocale): string[] {
  return [
    DATOCMS_CACHE_TAGS.navigation,
    `navigation:${locale}`,
    DATOCMS_CACHE_TAGS.siteSeo,
    `site-seo:${locale}`,
  ];
}

const loadLayoutChrome = cache(
  async (
    locale: AppLocale,
    includeDrafts: boolean,
  ): Promise<DatocmsResponse<LayoutChromeQueryResult>> => {
    const baseEditingUrl = process.env.NEXT_PUBLIC_DATOCMS_BASE_EDITING_URL;
    const sharedOptions = {
      variables: { locale: toDatoSiteLocale(locale) },
      includeDrafts,
      contentLink: includeDrafts && baseEditingUrl ? ("v1" as const) : undefined,
      baseEditingUrl: includeDrafts && baseEditingUrl ? baseEditingUrl : undefined,
      ...cdaFetchCache({
        includeDrafts,
        tags: chromeTags(locale),
        revalidate: 86400,
      }),
    };
    const result = await datocmsFetch<LayoutChromeQueryResult>({
      query: GET_LAYOUT_CHROME,
      ...sharedOptions,
    });
    if ("errors" in result && isMissingCategoryImageFieldError(result.errors)) {
      logWarnThrottled(
        `layout-chrome-no-cat-img:${locale}`,
        "datocms.layout-chrome",
        "NavMegaMenuCategoryRecord.image missing in CDA schema; retrying without category images",
      );
      return datocmsFetch<LayoutChromeQueryResult>({
        query: GET_LAYOUT_CHROME_WITHOUT_CATEGORY_IMAGE,
        ...sharedOptions,
      });
    }
    return result;
  },
);

export function getLayoutChrome(
  locale: AppLocale,
  includeDrafts: boolean,
): Promise<DatocmsResponse<LayoutChromeQueryResult>> {
  return loadLayoutChrome(locale, includeDrafts);
}

export function sliceChromeNavigation(
  result: DatocmsResponse<LayoutChromeQueryResult>,
): DatocmsResponse<GetNavigationQueryResult> {
  if ("errors" in result) return result;
  return { data: { navigation: result.data.navigation } };
}

export function sliceChromeSiteSeo(
  result: DatocmsResponse<LayoutChromeQueryResult>,
): DatocmsResponse<GetSiteSeoQueryResult> {
  if ("errors" in result) return result;
  return { data: { _site: result.data._site } };
}
