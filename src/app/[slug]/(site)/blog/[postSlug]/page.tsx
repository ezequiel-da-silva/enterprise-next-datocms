import { Container } from "@/components/atoms/container";
import { AuthorSection } from "@/components/patterns/author-section";
import { BreadcrumbNav } from "@/components/patterns/breadcrumb-nav";
import { JsonLdScript } from "@/components/patterns/seo-manager";
import { StructuredTextRenderer } from "@/components/patterns/structured-text-renderer";
import type { AppLocale } from "@/constants/i18n";
import { DEFAULT_APP_LOCALE, isAppLocale, toDatoSiteLocale } from "@/constants/i18n";
import { DatoResponsivePicture } from "@/components/patterns/dato-responsive-picture";
import {
  blogIndexLabel,
  blogIndexPath,
  getBlogIndexPage,
} from "@/infra/datocms/get-blog-index-page";
import { getPostBySlug } from "@/infra/datocms/get-blog";
import { loadProductCardsByHandle } from "@/infra/datocms/get-product-pages";
import { getStaticParamsBlogPosts } from "@/infra/datocms/static-params";
import { getVideoUiCopy } from "@/infra/datocms/get-ui-strings";
import { buildBlogPostJsonLdGraph } from "@/lib/seo/build-blog-post-jsonld";
import { buildDatoPageMetadata, cmsContentOgImage } from "@/lib/seo/build-dato-page-metadata";
import { unavailableFallbackTitle } from "@/lib/i18n/unavailable-fallback-title";
import { buildUnavailableMetadata } from "@/lib/seo/build-unavailable-metadata";
import {
  crumbsToNavItems,
  homeBreadcrumbLabel,
} from "@/lib/seo/breadcrumb-labels";
import { buildHreflangPathsFromSlugLocales } from "@/lib/seo/hreflang";
import { resolveSiteOgImage } from "@/lib/seo/resolve-site-og-image";
import { formatPublishedAt } from "@/lib/blog/format-published-at";
import { excerptPlainText, readPostExcerpt } from "@/lib/blog/excerpt";
import { resolveSpecializedImage } from "@/lib/datocms/resolve-specialized-image";
import { collectStructuredTextProductHandles } from "@/lib/datocms/st-product-handles";
import type { CdaStructuredTextValue } from "datocms-structured-text-utils";
import { INCLUDE_DRAFTS_PUBLIC } from "@/lib/datocms/include-drafts";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type BlogPostPageProps = {
  params: Promise<{ slug: string; postSlug: string }>;
};

export async function generateStaticParams() {
  return getStaticParamsBlogPosts();
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug, postSlug } = await params;
  if (!isAppLocale(slug)) {
    return buildUnavailableMetadata(unavailableFallbackTitle("article", DEFAULT_APP_LOCALE));
  }
  const locale = slug as AppLocale;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const [result, siteOg] = await Promise.all([
    getPostBySlug(toDatoSiteLocale(locale), postSlug, isEnabled),
    resolveSiteOgImage(locale, isEnabled),
  ]);

  if ("errors" in result || !result.data.post) {
    return buildUnavailableMetadata(unavailableFallbackTitle("article", locale));
  }

  const { post, _site } = result.data;
  return buildDatoPageMetadata({
    path: `/${locale}/blog/${postSlug}`,
    seoMetaTags: post._seoMetaTags,
    faviconMetaTags: _site.faviconMetaTags,
    seoSettingsSocial: post.seoSettingsSocial,
    fallbackTitle: post.postTitle,
    fallbackOgImage: cmsContentOgImage({ cover: post.coverImage }) ?? siteOg,
    openGraphType: "article",
    hreflangPaths: buildHreflangPathsFromSlugLocales(post.slugLocales, (l, s) => `/${l}/blog/${s}`),
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug, postSlug } = await params;
  if (!isAppLocale(slug)) {
    notFound();
  }
  const locale = slug as AppLocale;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const [result, blogPage, videoCopy] = await Promise.all([
    getPostBySlug(toDatoSiteLocale(locale), postSlug, isEnabled),
    getBlogIndexPage(locale, isEnabled),
    getVideoUiCopy(locale),
  ]);

  if ("errors" in result) {
    notFound();
  }

  const post = result.data.post;
  if (!post) {
    notFound();
  }

  const structured = post.postContent
    ? ({
        value: post.postContent.value,
        blocks: post.postContent.blocks ?? [],
        links: post.postContent.links ?? [],
        inlineBlocks: post.postContent.inlineBlocks ?? [],
      } satisfies CdaStructuredTextValue)
    : null;

  const productCardsByHandle = await loadProductCardsByHandle(
    collectStructuredTextProductHandles(structured),
    locale,
    isEnabled,
  );

  const cover = resolveSpecializedImage(post.coverImage);
  const coverMobile = cover.mobile;
  const coverDesktop = cover.desktop;
  const dateLabel = formatPublishedAt(locale, post._firstPublishedAt);
  const excerpt = readPostExcerpt(post as Record<string, unknown>);
  const excerptLead = excerptPlainText(excerpt);
  const blogPath = blogIndexPath(locale, blogPage);
  const blogLabel = blogIndexLabel(blogPage);

  return (
    <Container as="article" size="sm" name="BlogPost" className="py-12">
      <JsonLdScript graph={buildBlogPostJsonLdGraph(locale, postSlug, post)} />
      <header className="space-y-4">
        <BreadcrumbNav
          locale={locale}
          items={crumbsToNavItems([
            { name: homeBreadcrumbLabel(locale), path: `/${locale}` },
            { name: blogLabel, path: blogPath },
            { name: post.postTitle, path: `/${locale}/blog/${postSlug}` },
          ])}
        />
        <p className="text-xs text-muted-foreground">
          <time dateTime={post._firstPublishedAt}>{dateLabel}</time>
        </p>
        <h1 className="type-display">{post.postTitle}</h1>
        {excerptLead ? <p className="type-lead">{excerpt}</p> : null}
        {post.postCategory?.length ? (
          <div className="flex flex-wrap gap-2">
            {post.postCategory.map((c) => {
              const chip = (
                <>
                  {c.categoryColor?.hex ? (
                    <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden className="shrink-0">
                      <circle cx="4" cy="4" r="4" fill={c.categoryColor.hex} />
                    </svg>
                  ) : null}
                  {c.categoryName}
                </>
              );
              return c.categorySlug ? (
                <Link
                  key={c.id}
                  href={`/${locale}/blog/category/${c.categorySlug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-xs font-medium text-foreground hover:border-foreground/30"
                >
                  {chip}
                </Link>
              ) : (
                <span key={c.id} className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  {chip}
                </span>
              );
            })}
          </div>
        ) : null}
      </header>

      {coverMobile?.url ? (
        <figure className="mt-8 overflow-hidden rounded-xl border border-border bg-muted">
          <DatoResponsivePicture
            mobile={coverMobile}
            desktop={coverDesktop}
            className="h-auto w-full object-cover"
            sizes="(max-width: 768px) 100vw, 720px"
            fallbackAlt={post.postTitle}
            priority
          />
        </figure>
      ) : null}

      <div className="mt-10">
        <StructuredTextRenderer
          data={structured}
          contentLinkGroup={isEnabled}
          locale={locale}
          videoCopy={videoCopy}
          productCardsByHandle={productCardsByHandle}
        />
      </div>

      {post.postAuthor ? <AuthorSection author={post.postAuthor} locale={locale} contentLinkGroup={isEnabled} /> : null}
    </Container>
  );
}
