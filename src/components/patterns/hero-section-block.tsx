import type { AppLocale } from "@/constants/i18n";
import { Button } from "@/components/atoms/button";
import { Container } from "@/components/atoms/container";
import { DatoResponsivePicture } from "@/components/patterns/dato-responsive-picture";
import { HeroTrackedPrimaryCta } from "@/components/patterns/hero-select-content-link";
import { SmartLink } from "@/components/patterns/smart-link";
import { StructuredTextRenderer } from "@/components/patterns/structured-text-renderer";
import type { HeroSectionRecord, LinkBlockRecord } from "@/infra/datocms/types-page";
import {
  readCdaArray,
  readCdaBool,
  readCdaObject,
  readCdaString,
  readCdaStringForLogic,
} from "@/lib/datocms/cda-field";
import { cmsBlockAttrs } from "@/lib/datocms/cms-block-attrs";
import { resolveLinkBlock } from "@/lib/datocms/link-block";
import { resolveSpecializedImage } from "@/lib/datocms/resolve-specialized-image";
import { cn } from "@/lib/cn";
import type { CdaStructuredTextValue } from "datocms-structured-text-utils";

type HeroLayout = "text" | "image_side" | "image_overlay";

function readLayout(record: HeroSectionRecord): HeroLayout {
  const raw = readCdaStringForLogic(record, "layoutHero", "layout_hero").toLowerCase();
  const compact = raw.replace(/[\s-]+/g, "_");
  if (/_overlay\b/.test(compact) || compact === "overlay") return "image_overlay";
  if (/_side\b/.test(compact) || /\bimage_side\b/.test(compact)) return "image_side";
  return "text";
}

function structuredTextValueHasContent(value: unknown): boolean {
  if (value == null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value !== "object") return false;
  const doc = (value as { document?: { children?: unknown[] } }).document;
  if (!doc?.children || !Array.isArray(doc.children)) return false;
  return dastChildrenHaveText(doc.children);
}

function dastChildrenHaveText(nodes: unknown[]): boolean {
  for (const node of nodes) {
    if (node == null || typeof node !== "object") continue;
    const n = node as Record<string, unknown>;
    if (n.type === "span" && typeof n.value === "string" && n.value.trim() !== "") return true;
    if (Array.isArray(n.children) && dastChildrenHaveText(n.children)) return true;
  }
  return false;
}

function subtitleData(record: HeroSectionRecord) {
  return record.subtitleHero ?? readCdaObject<NonNullable<HeroSectionRecord["subtitleHero"]>>(record as Record<string, unknown>, "subtitleHero", "subtitle_hero");
}

function buttons(record: HeroSectionRecord): LinkBlockRecord[] {
  const raw =
    record.buttonHero ?? readCdaArray<LinkBlockRecord>(record, "buttonHero", "button_hero");
  return raw.filter((b): b is LinkBlockRecord => b != null && b.__typename === "LinkRecord");
}

function imageHero(record: HeroSectionRecord) {
  return record.imageHero ?? readCdaObject<NonNullable<HeroSectionRecord["imageHero"]>>(record as Record<string, unknown>, "imageHero", "image_hero");
}

function imageOverlay(record: HeroSectionRecord) {
  return record.imageOverlay ?? readCdaObject<NonNullable<HeroSectionRecord["imageOverlay"]>>(record as Record<string, unknown>, "imageOverlay", "image_overlay");
}

function heroCtaLinks(record: HeroSectionRecord, locale: AppLocale): LinkBlockRecord[] {
  if (!readCdaBool(record, "showButton", "show_button")) return [];
  return buttons(record).filter((link) => {
    const label = (link.ctaLabel ?? "").trim();
    return label.length > 0 && resolveLinkBlock(link, locale) != null;
  });
}

function HeroButtons({ record, locale }: { record: HeroSectionRecord; locale: AppLocale }) {
  const items = heroCtaLinks(record, locale);
  if (items.length === 0) return null;
  const layout = readLayout(record);
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      {items.map((link, index) => {
        const resolved = resolveLinkBlock(link, locale);
        if (index === 0 && resolved?.href && resolved.label) {
          return (
            <HeroTrackedPrimaryCta
              key={link.id}
              href={resolved.href}
              label={resolved.label}
              contentId={`${layout}:${resolved.href}`}
              newTab={resolved.newTab}
              ariaLabel={resolved.ariaLabel}
            />
          );
        }
        return (
          <Button
            key={link.id}
            asChild
            variant={index === 0 ? "primary" : "outline"}
            className="touch-target"
          >
            <SmartLink record={link} locale={locale} tone="inherit" />
          </Button>
        );
      })}
    </div>
  );
}

/** Repeats the hero's first CTA. The home uses this at the bottom when no closing banner exists. */
export function HeroPrimaryRepeat({
  record,
  locale,
}: {
  record: HeroSectionRecord;
  locale: AppLocale;
}) {
  const link = heroCtaLinks(record, locale)[0];
  if (!link) return null;
  const resolved = resolveLinkBlock(link, locale);
  if (resolved?.href && resolved.label) {
    return (
      <section className="not-prose mt-12 flex flex-wrap">
        <HeroTrackedPrimaryCta
          href={resolved.href}
          label={resolved.label}
          contentId={`${readLayout(record)}:${resolved.href}`}
          newTab={resolved.newTab}
          ariaLabel={resolved.ariaLabel}
        />
      </section>
    );
  }
  return (
    <section className="not-prose mt-12 flex flex-wrap">
      <Button asChild variant="primary" className="touch-target">
        <SmartLink record={link} locale={locale} tone="inherit" />
      </Button>
    </section>
  );
}

function HeroSubtitle({
  record,
  locale,
  className,
  contentLinkGroup,
}: {
  record: HeroSectionRecord;
  locale: AppLocale;
  className?: string;
  contentLinkGroup: boolean;
}) {
  const data = subtitleData(record);
  if (!data || !structuredTextValueHasContent(data.value)) return null;
  return (
    <div className={cn("type-lead mt-4 [&_p]:mt-0", className)}>
      <StructuredTextRenderer
        data={data as unknown as CdaStructuredTextValue}
        contentLinkGroup={contentLinkGroup}
        locale={locale}
      />
    </div>
  );
}

function HeroTitle({
  title,
  className,
  contentLinkGroup,
}: {
  title: string;
  className?: string;
  contentLinkGroup: boolean;
}) {
  const heading = (
    <h1 className={cn("type-display", className)}>
      {title}
    </h1>
  );
  if (!contentLinkGroup) return heading;
  return <div data-datocms-content-link-group="">{heading}</div>;
}

export function HeroSectionBlock({
  record,
  locale,
  contentLinkGroup = false,
}: {
  record: HeroSectionRecord;
  locale: AppLocale;
  contentLinkGroup?: boolean;
}) {
  const layout = readLayout(record);
  const title = readCdaString(record, "titleHero", "title_hero");
  const showHeroImg = readCdaBool(record, "showImageHero", "show_image_hero");
  const showOverlayImg = readCdaBool(record, "showImageOverlay", "show_image_overlay");
  const heroImg = resolveSpecializedImage(imageHero(record));
  const overlayImg = resolveSpecializedImage(imageOverlay(record));
  const heroMobile = showHeroImg ? heroImg.mobile : null;

  const textColumn = (
    <div className="min-w-0 flex-1">
      {title ? <HeroTitle title={title} contentLinkGroup={contentLinkGroup} /> : null}
      <HeroSubtitle record={record} locale={locale} contentLinkGroup={contentLinkGroup} />
      <HeroButtons record={record} locale={locale} />
    </div>
  );

  if (layout === "image_side") {
    return (
      <section
        {...cmsBlockAttrs(record)}
        data-datocms-content-link-boundary=""
        className="not-prose mb-12 grid gap-10 md:grid-cols-2 md:items-center md:gap-12"
      >
        {textColumn}
        {showHeroImg && heroMobile ? (
          <figure className="aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted/30 [&>picture]:block [&>picture]:h-full [&>picture]:w-full">
            <DatoResponsivePicture
              mobile={heroMobile}
              desktop={heroImg.desktop}
              className="h-full w-full object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 496px"
              fallbackAlt={title || undefined}
              priority
            />
          </figure>
        ) : (
          <div aria-hidden className="hidden md:block" />
        )}
      </section>
    );
  }

  if (layout === "image_overlay") {
    const overlayMobile = showOverlayImg ? overlayImg.mobile : null;
    const hasOverlayBg = Boolean(overlayMobile?.url);
    const showHeroColumn = Boolean(showHeroImg && heroMobile);

    return (
      <section
        {...cmsBlockAttrs(record)}
        data-datocms-content-link-boundary=""
        className={cn(
          "not-prose relative mb-12 min-h-[280px] overflow-hidden rounded-xl border border-border",
          !hasOverlayBg && "bg-muted/40",
        )}
      >
        {hasOverlayBg ? (
          <div className="absolute inset-0">
            <DatoResponsivePicture
              mobile={overlayMobile!}
              desktop={overlayImg.desktop}
              className="h-full w-full object-cover"
              sizes="(max-width: 1024px) 100vw, 992px"
              fallbackAlt={title || undefined}
              priority
            />
            {/* Exceção de paleta: scrim preto/branco sobre foto (independe do tema; garante contraste do texto). */}
            <div className="absolute inset-0 bg-black/25 dark:bg-black/30" aria-hidden />
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/20" aria-hidden />
          </div>
        ) : null}

        <div
          className={cn(
            "relative z-10 grid gap-10 py-10 md:gap-12 md:py-12",
            showHeroColumn && "md:grid-cols-2 md:items-center",
          )}
        >
          {showHeroColumn ? (
            <>
              <div className="min-w-0">
                {hasOverlayBg ? (
                  <div className="rounded-xl border border-white/15 bg-black/80 px-6 py-8 text-white">
                    {title ? (
                      <HeroTitle title={title} className="text-white" contentLinkGroup={contentLinkGroup} />
                    ) : null}
                    <HeroSubtitle
                      record={record}
                      locale={locale}
                      contentLinkGroup={contentLinkGroup}
                      className="mt-4 text-white [&_p]:mt-0 [&_a]:text-white"
                    />
                    <HeroButtons record={record} locale={locale} />
                  </div>
                ) : (
                  <div className="min-w-0">
                    {title ? <HeroTitle title={title} contentLinkGroup={contentLinkGroup} /> : null}
                    <HeroSubtitle
                      record={record}
                      locale={locale}
                      contentLinkGroup={contentLinkGroup}
                      className="mt-4 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4"
                    />
                    <HeroButtons record={record} locale={locale} />
                  </div>
                )}
              </div>
              <figure className="aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted/30 [&>picture]:block [&>picture]:h-full [&>picture]:w-full">
                <DatoResponsivePicture
                  mobile={heroMobile!}
                  desktop={heroImg.desktop}
                  className="h-full w-full object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 496px"
                  fallbackAlt={title || undefined}
                  priority={!hasOverlayBg}
                />
              </figure>
            </>
          ) : (
            <Container size="xs" padded={false} name="HeroOverlayNarrow">
              {hasOverlayBg ? (
                <div className="rounded-xl border border-white/15 bg-black/80 px-6 py-8 text-white">
                  {title ? (
                    <HeroTitle title={title} className="text-white" contentLinkGroup={contentLinkGroup} />
                  ) : null}
                  <HeroSubtitle
                    record={record}
                    locale={locale}
                    contentLinkGroup={contentLinkGroup}
                    className="mt-4 text-white [&_p]:mt-0 [&_a]:text-white"
                  />
                  <HeroButtons record={record} locale={locale} />
                </div>
              ) : (
                <>
                  {title ? <HeroTitle title={title} contentLinkGroup={contentLinkGroup} /> : null}
                  <HeroSubtitle
                    record={record}
                    locale={locale}
                    contentLinkGroup={contentLinkGroup}
                    className="mt-4 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4"
                  />
                  <HeroButtons record={record} locale={locale} />
                </>
              )}
            </Container>
          )}
        </div>
      </section>
    );
  }

  return (
    <section {...cmsBlockAttrs(record)} data-datocms-content-link-boundary="" className="not-prose mb-12">
      <div data-container="HeroText" className="w-full min-w-0">
        {textColumn}
      </div>
    </section>
  );
}
