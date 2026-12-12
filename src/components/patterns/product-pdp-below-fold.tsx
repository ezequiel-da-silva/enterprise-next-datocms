import {
  ProductQaSection,
  type ProductQuestionItem,
} from "@/components/patterns/product-qa-section";
import {
  ProductReviewsSection,
  type ProductReviewItem,
} from "@/components/patterns/product-reviews-section";
import { RecentlyViewedSection } from "@/components/patterns/recently-viewed-section";
import { RecentlyViewedTracker } from "@/components/patterns/recently-viewed-tracker";
import type { AppLocale } from "@/constants/i18n";
import type { BelfortObjectionItem } from "@/core/entities/shopify-metafields";
import {
  getStorefrontBestSellers,
  getStorefrontCollectionByHandle,
} from "@/infra/shopify/storefront";
import type { CartCopy } from "@/lib/i18n/cart-copy";
import type { PdpCopy } from "@/lib/i18n/pdp-copy";
import { mergeProductQuestions } from "@/lib/storefront/merge-product-questions";
import { pickRelatedProducts } from "@/lib/storefront/related-products";

type ProductPdpBelowFoldProps = {
  locale: AppLocale;
  handle: string;
  primaryCollectionHandle: string | null;
  reviews: ProductReviewItem[];
  questions: ProductQuestionItem[];
  belfortObjections: BelfortObjectionItem[];
  pdpCopy: PdpCopy;
  cartCopy: CartCopy;
};

/**
 * Below-the-fold PDP sections. Async so the buy box can flush first via Suspense;
 * related collection fetch stays out of the critical path.
 */
export async function ProductPdpBelowFold({
  locale,
  handle,
  primaryCollectionHandle,
  reviews,
  questions,
  belfortObjections,
  pdpCopy,
  cartCopy,
}: ProductPdpBelowFoldProps) {
  const relatedSource = primaryCollectionHandle
    ? ((await getStorefrontCollectionByHandle(primaryCollectionHandle, locale))?.products ?? [])
    : [];
  const relatedProducts = pickRelatedProducts(
    relatedSource.length > 0 ? relatedSource : await getStorefrontBestSellers(locale, 8),
    handle,
    8,
  );
  const mergedQuestions = mergeProductQuestions(questions, belfortObjections);

  return (
    <div className="mt-0">
      <ProductReviewsSection locale={locale} reviews={reviews} copy={pdpCopy} />
      <ProductQaSection questions={mergedQuestions} copy={pdpCopy} />
      <RecentlyViewedTracker handle={handle} />
      <RecentlyViewedSection
        locale={locale}
        title={cartCopy.recentlyViewedTitle}
        excludeHandle={handle}
        relatedProducts={relatedProducts}
        relatedTitle={pdpCopy.relatedTitle}
        className="mt-12 space-y-4"
      />
    </div>
  );
}