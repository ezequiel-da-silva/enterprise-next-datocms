import type { AppLocale } from "@/constants/i18n";
import { stripStega } from "react-datocms/stega";
import { buildFaqPageJsonLd } from "@/lib/seo/build-faq-jsonld";
import { buildPageWebPageJsonLd } from "@/lib/seo/build-page-webpage-jsonld";
import type { StorefrontMoney, StorefrontProduct } from "@/infra/shopify/storefront";
import { returnPolicyFor, shippingDetailsFor, type MarketPolicy } from "@/lib/seo/merchant-policy";
import {
  computeRatingAggregate,
  type ReviewJsonLdItem,
} from "@/lib/seo/build-reviews-jsonld";
import { getOrganizationId, getSiteBaseUrl } from "@/lib/seo/site-config";
import { shopifyCountryFromLocale } from "@/lib/shopify/locale-map";

/** One year ahead, `YYYY-MM-DD`: Storefront prices have no end date, Google recommends one. */
function priceValidUntil(now: Date): string {
  const next = new Date(now);
  next.setUTCFullYear(next.getUTCFullYear() + 1);
  return next.toISOString().slice(0, 10);
}

export function buildProductPageJsonLd(input: {
  locale: AppLocale;
  path: string;
  title: string;
  description?: string | null;
  catalog: { name: string; path: string };
  storefront: StorefrontProduct | null;
  /** Brand when Shopify has no `vendor` (organization name). */
  brandName: string;
  now?: Date;
  /** Shipping/returns of the locale's market (Dato `market_policy`); `null` omits both blocks. */
  policy?: MarketPolicy | null;
  /** Curated product reviews; AggregateRating only when at least one rated review exists. */
  reviews?: ReviewJsonLdItem[];
  /** Curated PDP Q&A (`product_page.questions`); emits one FAQPage node when at least one complete pair exists. */
  questions?: { id: string; question: string; answer: string }[];
}): Record<string, unknown>[] {
  const description = input.description?.trim() || undefined;
  const pageGraph = buildPageWebPageJsonLd({
    path: input.path,
    title: input.title,
    description: description ?? null,
    locale: input.locale,
    breadcrumbTrail: [{ name: input.catalog.name, path: input.catalog.path }],
  });

  const url = new URL(input.path, `${getSiteBaseUrl()}/`).toString();
  const storefront = input.storefront;
  const country = shopifyCountryFromLocale(input.locale);
  const validUntil = priceValidUntil(input.now ?? new Date());
  const policy = input.policy ?? null;
  const returnPolicy = returnPolicyFor(policy, country);

  type OfferSource = {
    price: StorefrontMoney;
    available: boolean;
    name: string | null;
    sku: string | null;
    gtin: string | null;
  };
  const offerSources: OfferSource[] = !storefront
    ? []
    : storefront.variants.length > 0
      ? storefront.variants.map((variant) => ({
          price: variant.price,
          available: variant.availableForSale,
          name: storefront.variants.length > 1 ? variant.title : null,
          sku: variant.sku,
          gtin: variant.barcode,
        }))
      : [
          {
            price: storefront.priceRange.minVariantPrice,
            available: storefront.availableForSale,
            name: null,
            sku: null,
            gtin: null,
          },
        ];
  const offers = offerSources.map((entry) => {
    const shipping = shippingDetailsFor(policy, country, entry.price.currencyCode);
    return {
      "@type": "Offer",
      ...(entry.name ? { name: entry.name } : {}),
      ...(entry.sku ? { sku: entry.sku } : {}),
      ...(entry.gtin ? { gtin: entry.gtin } : {}),
      price: entry.price.amount,
      priceCurrency: entry.price.currencyCode,
      priceValidUntil: validUntil,
      availability: entry.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": getOrganizationId() },
      url,
      ...(shipping ? { shippingDetails: shipping } : {}),
      ...(returnPolicy ? { hasMerchantReturnPolicy: returnPolicy } : {}),
    };
  });

  const imageUrls = storefront
    ? [...new Set([storefront.featuredImage?.url, ...storefront.images.map((image) => image.url)])].filter(
        (value): value is string => Boolean(value),
      )
    : [];

  const brandName = storefront?.vendor || input.brandName.trim();
  const productSku = offerSources.length === 1 ? offerSources[0]?.sku : null;
  const productGtin = offerSources.length === 1 ? offerSources[0]?.gtin : null;

  const ratedReviews = (input.reviews ?? []).filter(
    (r) => Number.isFinite(r.rating) && r.rating >= 1 && r.rating <= 5 && r.comment.trim() && r.authorName.trim(),
  );
  const aggregate = computeRatingAggregate(ratedReviews);

  const product: Record<string, unknown> = {
    "@type": "Product",
    name: storefront?.title ?? input.title,
    url,
    ...(description ? { description } : {}),
    ...(productSku ? { sku: productSku } : {}),
    ...(productGtin ? { gtin: productGtin } : {}),
    ...(brandName ? { brand: { "@type": "Brand", name: brandName } } : {}),
    ...(imageUrls.length === 1 ? { image: imageUrls[0] } : {}),
    ...(imageUrls.length > 1 ? { image: imageUrls } : {}),
    ...(offers.length === 1 ? { offers: offers[0] } : {}),
    ...(offers.length > 1 ? { offers } : {}),
    ...(aggregate
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: aggregate.average,
            reviewCount: aggregate.count,
            bestRating: 5,
            worstRating: 1,
          },
          review: ratedReviews.map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.authorName },
            reviewRating: {
              "@type": "Rating",
              ratingValue: r.rating,
              bestRating: 5,
              worstRating: 1,
            },
            reviewBody: r.comment,
          })),
        }
      : {}),
  };

  const faq = buildFaqPageJsonLd(
    (input.questions ?? [])
      .map((item) => ({
        id: item.id,
        question: stripStega(item.question).trim(),
        answer: stripStega(item.answer).trim(),
      }))
      .filter((item) => item.question && item.answer),
  );

  return [product, ...pageGraph, ...(faq ? [faq] : [])];
}
