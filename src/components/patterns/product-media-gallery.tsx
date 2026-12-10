"use client";

import { ProductMediaLightbox } from "@/components/patterns/product-media-lightbox";
import type { ProductGalleryCopy } from "@/lib/i18n/product-gallery-copy";
import { PDP_GALLERY_SIZES } from "@/lib/datocms-image-loader";
import type { ProductGalleryItem } from "@/lib/shopify/product-gallery-items";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

export type { ProductGalleryItem } from "@/lib/shopify/product-gallery-items";

type ProductMediaGalleryProps = {
  items: ProductGalleryItem[];
  /** When the selected variant changes, sync the active image URL if present in the gallery. */
  activeImageUrl?: string | null;
  onActiveImageUrlChange?: (url: string) => void;
  thumbnailLabel: string;
  galleryCopy: ProductGalleryCopy;
};

export function ProductMediaGallery({
  items,
  activeImageUrl = null,
  onActiveImageUrlChange,
  thumbnailLabel,
  galleryCopy,
}: ProductMediaGalleryProps) {
  const openTriggerRef = useRef<HTMLButtonElement>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeIndex = useMemo(() => {
    if (activeImageUrl) {
      const byUrl = items.findIndex((item) => item.kind === "image" && item.url === activeImageUrl);
      if (byUrl >= 0) return byUrl;
    }
    return 0;
  }, [items, activeImageUrl]);

  const [lightboxIndex, setLightboxIndex] = useState(activeIndex);
  const trackRef = useRef<HTMLDivElement>(null);
  const [slideIndex, setSlideIndex] = useState(activeIndex);
  const main = items[activeIndex] ?? items[0] ?? null;

  // Variant selection moves the carousel to that image (touch layouts only scroll when overflowing).
  useEffect(() => {
    const el = trackRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({ left: activeIndex * el.clientWidth, behavior: "smooth" });
    setSlideIndex(activeIndex);
  }, [activeIndex]);

  if (!main) return <div />;

  function selectIndex(next: number) {
    const item = items[next];
    if (!item) return;
    if (item.kind === "image") onActiveImageUrlChange?.(item.url);
  }

  function openAt(index: number) {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }

  const multiple = items.length > 1;

  // Touch carousel: keep the `1 / N` indicator in sync with the scroll position.
  function handleScroll() {
    const el = trackRef.current;
    if (!el || !multiple) return;
    const next = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    if (next !== slideIndex) setSlideIndex(Math.min(items.length - 1, Math.max(0, next)));
  }

  return (
    <div className="space-y-3">
      <figure className="relative overflow-hidden rounded-xl bg-muted/30">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          data-testid="pdp-gallery-track"
          className={
            multiple
              ? "flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] lg:block lg:overflow-visible [&::-webkit-scrollbar]:hidden"
              : undefined
          }
        >
          {items.map((item, index) => {
            const isMain = index === activeIndex;
            return (
              <div
                key={item.id}
                data-gallery-slide=""
                className={
                  multiple
                    ? ["w-full shrink-0 snap-center", isMain ? "" : "lg:hidden"].join(" ")
                    : undefined
                }
                style={!multiple && !isMain ? { display: "none" } : undefined}
              >
                {item.kind === "image" ? (
                  <button
                    ref={isMain ? openTriggerRef : undefined}
                    type="button"
                    className="group/zoom relative block w-full cursor-zoom-in border-0 bg-transparent p-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    aria-label={galleryCopy.openGallery}
                    onClick={() => openAt(index)}
                  >
                    <Image
                      key={item.url}
                      src={item.url}
                      alt={item.alt}
                      width={item.width}
                      height={item.height}
                      sizes={PDP_GALLERY_SIZES}
                      style={{ aspectRatio: `${item.width} / ${item.height}` }}
                      {...(isMain
                        ? { priority: true, fetchPriority: "high" as const, decoding: "sync" as const }
                        : /* Secondary slides are `lg:hidden` on desktop (0×0) — omit lazy. */
                          { decoding: "async" as const })}
                      className="mx-auto h-auto max-h-[34svh] w-full object-contain lg:max-h-none"
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute bottom-3 right-3 inline-flex size-9 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm"
                    >
                      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5M11 8v6M8 11h6" />
                      </svg>
                    </span>
                  </button>
                ) : (
                  <div className="relative">
                    <video
                      key={item.sources.map((s) => s.url).join("|")}
                      controls
                      playsInline
                      preload="metadata"
                      poster={item.previewUrl ?? undefined}
                      className="h-auto max-h-[34svh] w-full bg-muted object-contain lg:max-h-none"
                      aria-label={item.alt ?? galleryCopy.playVideo}
                    >
                      {item.sources.map((source) => (
                        <source key={source.url} src={source.url} type={source.mimeType} />
                      ))}
                    </video>
                    <button
                      ref={isMain ? openTriggerRef : undefined}
                      type="button"
                      className="absolute right-3 top-3 rounded-md bg-background/90 px-2 py-1 text-xs font-medium text-foreground shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      onClick={() => openAt(index)}
                    >
                      {galleryCopy.openGallery}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {multiple ? (
          <p
            data-testid="pdp-gallery-indicator"
            aria-live="polite"
            className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium tabular-nums text-foreground shadow-sm lg:hidden"
          >
            {slideIndex + 1} / {items.length}
          </p>
        ) : null}
      </figure>
      {items.length > 1 ? (
        <ul className="m-0 hidden list-none flex-wrap gap-2 p-0 lg:flex">
          {items.map((item, index) => {
            const pressed = index === activeIndex;
            const thumbUrl =
              item.kind === "image" ? item.url : (item.previewUrl ?? item.sources[0]?.url ?? "");
            const thumbAlt = item.kind === "image" ? "" : "";
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={pressed}
                  aria-label={`${thumbnailLabel} ${index + 1}${item.kind === "video" ? ` — ${galleryCopy.playVideo}` : ""}`}
                  onClick={() => {
                    selectIndex(index);
                    if (item.kind === "video") openAt(index);
                  }}
                  className={[
                    "relative touch-target cursor-pointer overflow-hidden rounded-xl border border-border bg-muted/30 p-0",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    pressed ? "border-foreground" : "hover:border-foreground/40",
                  ].join(" ")}
                >
                  {thumbUrl ? (
                    <Image
                      src={thumbUrl}
                      alt={thumbAlt}
                      width={64}
                      height={64}
                      sizes="64px"
                      loading="lazy"
                      className="h-16 w-16 object-cover"
                    />
                  ) : (
                    <span className="block h-16 w-16 bg-muted" aria-hidden />
                  )}
                  {item.kind === "video" ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-foreground/20" aria-hidden>
                      <svg className="h-4 w-4 text-background" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      <ProductMediaLightbox
        open={lightboxOpen}
        items={items}
        index={lightboxIndex}
        copy={galleryCopy}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIndex}
        returnFocusRef={openTriggerRef}
      />
    </div>
  );
}
