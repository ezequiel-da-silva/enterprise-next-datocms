import type { AppLocale } from "@/constants/i18n";
import { toDatoSiteLocale } from "@/constants/i18n";
import { cdaFetchCache } from "@/infra/datocms/cda-fetch-cache";
import { datocmsFetch, type DatocmsResponse } from "@/infra/datocms/client";
import type { ProductPageByHandleQuery } from "@/infra/datocms/generated/operations.types";
import { PRODUCT_PAGE_BY_HANDLE } from "@/infra/datocms/queries";
import { logWarnThrottled } from "@/infra/observability/log-error";
import { cache } from "react";

/**
 * Same query without `product_review.media` (added by migration 1792400000). Used while an
 * environment (e.g. prod before promote) does not have the field yet; the PDP then renders
 * without review photos instead of a 404.
 */
export const PRODUCT_PAGE_BY_HANDLE_WITHOUT_REVIEW_MEDIA = PRODUCT_PAGE_BY_HANDLE.replace(
  /\s+media \{\s+id\s+url\s+alt\s+width\s+height\s+\}(?=\s+_editingUrl @include\(if: \$withEditingUrl\)\s+\}\s+questions)/,
  "",
);

function baseEditingOptions(includeDrafts: boolean) {
  const baseEditingUrl = process.env.NEXT_PUBLIC_DATOCMS_BASE_EDITING_URL;
  return {
    contentLink: includeDrafts && baseEditingUrl ? ("v1" as const) : undefined,
    baseEditingUrl: includeDrafts && baseEditingUrl ? baseEditingUrl : undefined,
  };
}

const loadProductPage = cache(
  async (
    locale: AppLocale,
    handle: string,
    includeDrafts: boolean,
  ): Promise<DatocmsResponse<ProductPageByHandleQuery>> => {
    const editing = baseEditingOptions(includeDrafts);
    const run = (query: string) =>
      datocmsFetch<ProductPageByHandleQuery>({
        query,
        variables: {
          locale: toDatoSiteLocale(locale),
          handle,
          withEditingUrl: Boolean(editing.baseEditingUrl),
        },
        includeDrafts,
        ...editing,
        ...cdaFetchCache({
          includeDrafts,
          tags: ["datocms:product", `product:${handle}`],
          revalidate: 86400,
          bypassPublishedCacheInDev: true,
        }),
      });

    const result = await run(PRODUCT_PAGE_BY_HANDLE);
    if (
      "errors" in result &&
      result.errors.some((error) => /\bmedia\b/i.test(error.message)) &&
      PRODUCT_PAGE_BY_HANDLE_WITHOUT_REVIEW_MEDIA !== PRODUCT_PAGE_BY_HANDLE
    ) {
      logWarnThrottled(
        "product-page-review-media-missing",
        "datocms.product-page",
        "product_review.media missing in this Dato environment; retrying without review photos (run the 1792400000 migration)",
      );
      return run(PRODUCT_PAGE_BY_HANDLE_WITHOUT_REVIEW_MEDIA);
    }
    return result;
  },
);

export function getProductPageByHandle(
  locale: AppLocale,
  handle: string,
  includeDrafts: boolean,
): Promise<DatocmsResponse<ProductPageByHandleQuery>> {
  return loadProductPage(locale, handle, includeDrafts);
}
