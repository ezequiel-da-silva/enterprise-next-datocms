import { Container } from "@/components/atoms/container";
import { PostCard } from "@/components/patterns/post-card";
import { BreadcrumbNav } from "@/components/patterns/breadcrumb-nav";
import { JsonLdScript } from "@/components/patterns/seo-manager";
import { StructuredTextRenderer } from "@/components/patterns/structured-text-renderer";
import type { AppLocale } from "@/constants/i18n";
import { DEFAULT_APP_LOCALE, isAppLocale, toDatoSiteLocale } from "@/constants/i18n";
import {
  blogIndexLabel,
  blogIndexPath,
  getBlogIndexPage,
} from "@/infra/datocms/get-blog-index-page";
import { getCategoryBySlug, getPostsByCategory } from "@/infra/datocms/get-blog";
import { getStaticParamsCategories } from "@/infra/datocms/static-params";
import { buildDatoPageMetadata } from "@/lib/seo/build-dato-page-metadata";
import { unavailableFallbackTitle } from "@/lib/i18n/unavailable-fallback-title";
import { buildUnavailableMetadata } from "@/lib/seo/build-unavailable-metadata";
import { buildListingPageJsonLd } from "@/lib/seo/build-listing-page-jsonld";
import {
  crumbsToNavItems,
  homeBreadcrumbLabel,
} from "@/lib/seo/breadcrumb-labels";
import { buildHreflangPathsFromSlugLocales } from "@/lib/seo/hreflang";
import { resolveSiteOgImage } from "@/lib/seo/resolve-site-og-image";
import { postListingJsonLdItem } from "@/lib/blog/excerpt";
import type { CdaStructuredTextValue } from "datocms-structured-text-utils";
import { INCLUDE_DRAFTS_PUBLIC } from "@/lib/datocms/include-drafts";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { stripStega } from "react-datocms/stega";

type CategoryPageProps = {
  params: Promise<{ slug: string; categorySlug: string }>;
};

export async function generateStaticParams() {
  return getStaticParamsCategories();
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug, categorySlug } = await params;
  if (!isAppLocale(slug)) {
    return buildUnavailableMetadata(unavailableFallbackTitle("category", DEFAULT_APP_LOCALE));
  }
  const locale = slug as AppLocale;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const [result, siteOg] = await Promise.all([
    getCategoryBySlug(toDatoSiteLocale(locale), categorySlug, isEnabled),
    resolveSiteOgImage(locale, isEnabled),
  ]);

  if ("errors" in result || !result.data.category) {
    return buildUnavailableMetadata(unavailableFallbackTitle("category", locale));
  }

  const { category, _site } = result.data;
  return buildDatoPageMetadata({
    path: `/${locale}/blog/category/${categorySlug}`,
    seoMetaTags: category._seoMetaTags,
    faviconMetaTags: _site.faviconMetaTags,
    seoSettingsSocial: category.seoSettingsSocial,
    fallbackTitle: category.categoryName,
    fallbackOgImage: siteOg,
    hreflangPaths: buildHreflangPathsFromSlugLocales(category.slugLocales, (l, s) => `/${l}/blog/category/${s}`),
  });
}

export default async function CategoryPostsPage({ params }: CategoryPageProps) {
  const { slug, categorySlug } = await params;
  if (!isAppLocale(slug)) {
    notFound();
  }
  const locale = slug as AppLocale;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const [categoryResult, blogPage] = await Promise.all([
    getCategoryBySlug(toDatoSiteLocale(locale), categorySlug, isEnabled),
    getBlogIndexPage(locale, isEnabled),
  ]);

  if ("errors" in categoryResult) {
    notFound();
  }

  const category = categoryResult.data.category;
  if (!category) {
    notFound();
  }

  const postsResult = await getPostsByCategory(toDatoSiteLocale(locale), category.id, isEnabled);
  if ("errors" in postsResult) {
    notFound();
  }

  const posts = postsResult.data.allPosts;
  const desc = category.categoryDescription;
  const descData: CdaStructuredTextValue | null =
    desc && desc.value
      ? {
          value: desc.value,
          blocks: desc.blocks as CdaStructuredTextValue["blocks"],
          links: desc.links as CdaStructuredTextValue["links"],
          inlineBlocks: desc.inlineBlocks,
        }
      : null;

  const icon = category.categoryIcon;
  const colorHex = category.categoryColor?.hex;
  const blogPath = blogIndexPath(locale, blogPage);
  const blogLabel = blogIndexLabel(blogPage);
  const categoryPath = `/${locale}/blog/category/${categorySlug}`;
  const jsonLd = buildListingPageJsonLd(
    locale,
    categoryPath,
    category.categoryName,
    [{ name: stripStega(blogLabel), path: blogPath }],
    posts.map((post) => postListingJsonLdItem(post as Record<string, unknown>, locale)),
  );

  return (
    <Container
      size="lg"
      name="BlogCategory"
      className="py-12"
      data-cms-record="CategoryRecord"
      data-cms-record-id={category.id}
    >
      <JsonLdScript graph={jsonLd} />
      <BreadcrumbNav
        locale={locale}
        items={crumbsToNavItems([
          { name: homeBreadcrumbLabel(locale), path: `/${locale}` },
          { name: blogLabel, path: blogPath },
          { name: category.categoryName, path: categoryPath },
        ])}
      />

      <header className="mt-6 space-y-4 border-b border-border pb-8">
        <div className="flex flex-wrap items-center gap-3">
          {icon?.url ? (
            <Image
              src={icon.url}
              alt={icon.alt?.trim() || category.categoryName}
              width={icon.width ?? 48}
              height={icon.height ?? 48}
              sizes="48px"
              className="size-12 rounded-lg border border-border bg-muted object-cover"
            />
          ) : null}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {colorHex ? (
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className="shrink-0">
                  <circle cx="5" cy="5" r="5" fill={colorHex} />
                </svg>
              ) : null}
              <h1 className="type-display">{category.categoryName}</h1>
            </div>
            {category.categorySlug ? (
              <p className="mt-1 text-xs text-muted-foreground">
                <span className="font-mono">/{category.categorySlug}</span>
              </p>
            ) : null}
          </div>
        </div>
        {descData ? (
          <div className="type-body">
            <StructuredTextRenderer data={descData} contentLinkGroup={isEnabled} locale={locale} />
          </div>
        ) : null}
      </header>

      <section data-ui-section="CategoryPosts" className="mt-10" aria-labelledby="categoria-artigos">
        <h2 id="categoria-artigos" className="type-heading">
          Artigos nesta categoria
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <PostCard key={post.id} post={post} locale={locale} priority={index === 0} />
          ))}
        </div>
      </section>
    </Container>
  );
}
