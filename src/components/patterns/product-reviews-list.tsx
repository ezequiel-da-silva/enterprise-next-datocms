"use client";

import { StarRating } from "@/components/atoms/star-rating";
import { ProductMediaLightbox } from "@/components/patterns/product-media-lightbox";
import { cmsRecordAttrs } from "@/lib/datocms/cms-block-attrs";
import type { ReviewMediaItem } from "@/lib/datocms/parse-review-media";
import type { ProductGalleryCopy } from "@/lib/i18n/product-gallery-copy";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";

export type ProductReviewListItem = {
  id: string;
  authorName: string;
  rating: number;
  title: string | null;
  comment: string;
  verifiedRider: boolean;
  /** Pre-formatted on the server (locale-aware). */
  dateLabel: string | null;
  media: ReviewMediaItem[];
  editingUrl?: string | null;
};

type ProductReviewsListProps = {
  reviews: ProductReviewListItem[];
  labels: { verifiedRider: string; filterAll: string; filterPhotos: string };
  galleryCopy: ProductGalleryCopy;
};

type Filter = "all" | "photos";

function VerifiedChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-xs font-medium text-foreground">
      <svg viewBox="0 0 16 16" className="size-3.5 text-foreground" aria-hidden>
        <path
          fill="currentColor"
          d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm3.03 4.72-3.4 3.4a.75.75 0 0 1-1.06 0l-1.6-1.6a.75.75 0 1 1 1.06-1.06l1.07 1.07 2.87-2.87a.75.75 0 1 1 1.06 1.06Z"
        />
      </svg>
      {label}
    </span>
  );
}

/**
 * Review cards with an "All / With photos" filter (shown only when at least one review has photos)
 * and reviewer thumbnails that reuse the PDP lightbox.
 */
export function ProductReviewsList({ reviews, labels, galleryCopy }: ProductReviewsListProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [lightbox, setLightbox] = useState<{ items: ReviewMediaItem[]; index: number } | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const photoCount = useMemo(() => reviews.filter((r) => r.media.length > 0).length, [reviews]);
  const visible = filter === "photos" ? reviews.filter((r) => r.media.length > 0) : reviews;

  const lightboxItems = useMemo(
    () =>
      (lightbox?.items ?? []).map((m) => ({
        kind: "image" as const,
        id: m.id,
        url: m.url,
        alt: m.alt,
        width: m.width,
        height: m.height,
      })),
    [lightbox],
  );

  return (
    <div className="space-y-4">
      {photoCount > 0 ? (
        <div role="group" aria-label={labels.filterAll} className="flex flex-wrap gap-2" data-testid="reviews-filter">
          {(
            [
              ["all", labels.filterAll, reviews.length],
              ["photos", labels.filterPhotos, photoCount],
            ] as const
          ).map(([id, label, count]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={[
                "touch-target inline-flex items-center gap-1.5 rounded-full border px-4 text-sm font-medium",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                filter === id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:border-foreground/40",
              ].join(" ")}
            >
              {label}
              <span className="tabular-nums opacity-80">({count})</span>
            </button>
          ))}
        </div>
      ) : null}

      <ul
        className={
          visible.length === 1
            ? "m-0 grid list-none grid-cols-1 gap-4 p-0"
            : "m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2"
        }
      >
        {visible.map((review) => (
          <li key={review.id} className="min-w-0">
            <article
              className="flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground"
              data-datocms-content-link-boundary=""
              {...cmsRecordAttrs({ __typename: "ProductReviewRecord", id: review.id })}
              {...(review.editingUrl ? { "data-datocms-content-link-url": review.editingUrl } : {})}
            >
              <header className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-medium text-card-foreground">{review.authorName}</h3>
                  {review.verifiedRider ? <VerifiedChip label={labels.verifiedRider} /> : null}
                </div>
                {review.rating > 0 ? (
                  <StarRating rating={review.rating} label={`${review.rating} / 5`} />
                ) : null}
                {review.title ? <p className="text-sm font-medium text-foreground">{review.title}</p> : null}
                {review.dateLabel ? <p className="text-xs text-muted-foreground">{review.dateLabel}</p> : null}
              </header>
              {review.comment ? (
                <p className="type-body whitespace-pre-wrap leading-relaxed text-foreground">{review.comment}</p>
              ) : null}
              {review.media.length > 0 ? (
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0" data-testid="review-photos">
                  {review.media.map((photo, index) => (
                    <li key={photo.id}>
                      <button
                        type="button"
                        aria-label={`${galleryCopy.openGallery}: ${photo.alt}`}
                        onClick={(event) => {
                          returnFocusRef.current = event.currentTarget;
                          setLightbox({ items: review.media, index });
                        }}
                        className="touch-target relative block cursor-zoom-in overflow-hidden rounded-lg border border-border p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <Image
                          src={photo.url}
                          alt=""
                          width={64}
                          height={64}
                          sizes="64px"
                          loading="lazy"
                          className="size-16 object-cover"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          </li>
        ))}
      </ul>

      <ProductMediaLightbox
        open={lightbox !== null}
        items={lightboxItems}
        index={lightbox?.index ?? 0}
        copy={galleryCopy}
        onClose={() => setLightbox(null)}
        onIndexChange={(index) => setLightbox((current) => (current ? { ...current, index } : current))}
        returnFocusRef={returnFocusRef}
      />
    </div>
  );
}
