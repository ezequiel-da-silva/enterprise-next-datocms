import { StarRating } from "@/components/atoms/star-rating";
import { ProductReviewsList } from "@/components/patterns/product-reviews-list";
import type { AppLocale } from "@/constants/i18n";
import type { ReviewMediaItem } from "@/lib/datocms/parse-review-media";
import { PRODUCT_GALLERY_COPY } from "@/lib/i18n/product-gallery-copy";
import { resolvePdpReviewsAggregate, type PdpCopy } from "@/lib/i18n/pdp-copy";
import { formatRatingAverage } from "@/lib/i18n/reviews-copy";
import { buildRatingHistogram, computeRatingAggregate } from "@/lib/seo/build-reviews-jsonld";

export type ProductReviewItem = {
  id: string;
  authorName: string;
  rating: number;
  title: string | null;
  comment: string;
  verifiedRider: boolean;
  date: string | null;
  media?: ReviewMediaItem[];
  editingUrl?: string | null;
};

type ProductReviewsSectionProps = {
  locale: AppLocale;
  reviews: ProductReviewItem[];
  copy: Pick<
    PdpCopy,
    | "reviewsTitle"
    | "verifiedRider"
    | "reviewsAggregateTemplate"
    | "reviewsEmpty"
    | "reviewsFilterAll"
    | "reviewsFilterPhotos"
  >;
};

function formatReviewDate(locale: AppLocale, raw: string | null): string | null {
  if (!raw?.trim()) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw.trim();
  const tag = locale === "pt" ? "pt-BR" : locale === "es" ? "es-ES" : "en-US";
  return new Intl.DateTimeFormat(tag, { year: "numeric", month: "short", day: "numeric" }).format(date);
}

/**
 * Product-page curated reviews (or empty-state cue when none are published). From `lg` the summary
 * + histogram sit in a left column and the review list on the right.
 */
export function ProductReviewsSection({ locale, reviews, copy }: ProductReviewsSectionProps) {
  const headingId = "product-reviews-heading";

  if (reviews.length === 0) {
    return (
      <section
        className="mt-12 space-y-2"
        aria-labelledby={headingId}
        data-datocms-content-link-boundary=""
      >
        <h2 id={headingId} className="type-heading">
          {copy.reviewsTitle}
        </h2>
        <p className="text-sm text-muted-foreground">{copy.reviewsEmpty}</p>
      </section>
    );
  }

  const rated = reviews
    .filter((r) => Number.isFinite(r.rating) && r.rating >= 1 && r.rating <= 5 && r.comment.trim())
    .map((r) => ({
      id: r.id,
      authorName: r.authorName,
      rating: r.rating,
      comment: r.comment,
    }));
  const aggregate = computeRatingAggregate(rated);
  const histogram = buildRatingHistogram(rated);
  const averageLabel = aggregate ? formatRatingAverage(aggregate.average, locale) : null;
  const aggregateLabel =
    aggregate && averageLabel
      ? resolvePdpReviewsAggregate(copy.reviewsAggregateTemplate, averageLabel, aggregate.count)
      : null;

  return (
    <section
      className="mt-12 grid gap-6 scroll-mt-24 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-10"
      aria-labelledby={headingId}
      data-datocms-content-link-boundary=""
    >
      <div className="space-y-2 lg:sticky lg:top-24 lg:self-start">
        <h2 id={headingId} className="type-heading scroll-mt-24">
          {copy.reviewsTitle}
        </h2>
        {aggregate && aggregateLabel ? (
          <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
            <StarRating rating={aggregate.average} />
            <span>{aggregateLabel}</span>
          </p>
        ) : null}
        {histogram ? (
          <ul className="m-0 grid max-w-sm list-none gap-1.5 p-0 pt-2" data-testid="rating-histogram">
            {histogram.rows.map((row) => (
              <li key={row.stars} className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-3 text-sm">
                <span className="text-foreground">{row.stars} ★</span>
                <meter
                  min={0}
                  max={histogram.total}
                  value={row.count}
                  aria-label={`${row.stars} ★: ${row.count}`}
                  className="h-2 w-full"
                />
                <span className="text-right tabular-nums text-muted-foreground">{row.count}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <ProductReviewsList
        reviews={reviews.map((review) => ({
          id: review.id,
          authorName: review.authorName,
          rating: review.rating,
          title: review.title,
          comment: review.comment,
          verifiedRider: review.verifiedRider,
          dateLabel: formatReviewDate(locale, review.date),
          media: review.media ?? [],
          editingUrl: review.editingUrl ?? null,
        }))}
        labels={{
          verifiedRider: copy.verifiedRider,
          filterAll: copy.reviewsFilterAll,
          filterPhotos: copy.reviewsFilterPhotos,
        }}
        galleryCopy={PRODUCT_GALLERY_COPY[locale]}
      />
    </section>
  );
}
