import { Container } from "@/components/atoms/container";
import { PostCard } from "@/components/patterns/post-card";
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
import { getAuthorBySlug, getPostsByAuthor } from "@/infra/datocms/get-blog";
import { getStaticParamsAuthors } from "@/infra/datocms/static-params";
import { isSafeExternalHref } from "@/lib/datocms/link-block";
import { buildDatoPageMetadata } from "@/lib/seo/build-dato-page-metadata";
import { unavailableFallbackTitle } from "@/lib/i18n/unavailable-fallback-title";
import { buildUnavailableMetadata } from "@/lib/seo/build-unavailable-metadata";
import { buildListingPageJsonLd } from "@/lib/seo/build-listing-page-jsonld";
import { buildAuthorPersonJsonLd } from "@/lib/seo/build-author-person-jsonld";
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
import { notFound } from "next/navigation";
import { stripStega } from "react-datocms/stega";

type AuthorPageProps = {
  params: Promise<{ slug: string; authorSlug: string }>;
};

export async function generateStaticParams() {
  return getStaticParamsAuthors();
}

export async function generateMetadata({ params }: AuthorPageProps): Promise<Metadata> {
  const { slug, authorSlug } = await params;
  if (!isAppLocale(slug)) {
    return buildUnavailableMetadata(unavailableFallbackTitle("author", DEFAULT_APP_LOCALE));
  }
  const locale = slug as AppLocale;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const [result, siteOg] = await Promise.all([
    getAuthorBySlug(toDatoSiteLocale(locale), authorSlug, isEnabled),
    resolveSiteOgImage(locale, isEnabled),
  ]);

  if ("errors" in result || !result.data.author) {
    return buildUnavailableMetadata(unavailableFallbackTitle("author", locale));
  }

  const { author, _site } = result.data;
  return buildDatoPageMetadata({
    path: `/${locale}/blog/author/${authorSlug}`,
    seoMetaTags: author._seoMetaTags,
    faviconMetaTags: _site.faviconMetaTags,
    seoSettingsSocial: author.seoSettingsSocial,
    fallbackTitle: author.authorName,
    fallbackOgImage: siteOg,
    hreflangPaths: buildHreflangPathsFromSlugLocales(author.slugLocales, (l, s) => `/${l}/blog/author/${s}`),
  });
}

export default async function AuthorProfilePage({ params }: AuthorPageProps) {
  const { slug, authorSlug } = await params;
  if (!isAppLocale(slug)) {
    notFound();
  }
  const locale = slug as AppLocale;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const [authorResult, blogPage] = await Promise.all([
    getAuthorBySlug(toDatoSiteLocale(locale), authorSlug, isEnabled),
    getBlogIndexPage(locale, isEnabled),
  ]);

  if ("errors" in authorResult) {
    notFound();
  }

  const author = authorResult.data.author;
  if (!author) {
    notFound();
  }

  const postsResult = await getPostsByAuthor(toDatoSiteLocale(locale), author.id, isEnabled);
  if ("errors" in postsResult) {
    notFound();
  }

  const posts = postsResult.data.allPosts;
  const bio = author.authorBio;
  const bioData: CdaStructuredTextValue | null =
    bio && bio.value
      ? {
          value: bio.value,
          blocks: bio.blocks as CdaStructuredTextValue["blocks"],
          links: bio.links as CdaStructuredTextValue["links"],
          inlineBlocks: bio.inlineBlocks,
        }
      : null;

  const avatarMobile = author.avatarBio?.asset;
  const avatarDesktop = author.avatarBio?.assetDesktop;
  const social = author.authorSocialLinks[0];
  const socialHref = social?.url && isSafeExternalHref(social.url) ? social.url : null;
  const role = author.authorRole?.trim() ?? "";
  const blogPath = blogIndexPath(locale, blogPage);
  const blogLabel = blogIndexLabel(blogPage);
  const authorPath = `/${locale}/blog/author/${authorSlug}`;
  const listingLd = buildListingPageJsonLd(
    locale,
    authorPath,
    author.authorName,
    [{ name: stripStega(blogLabel), path: blogPath }],
    posts.map((post) => postListingJsonLdItem(post as Record<string, unknown>, locale)),
  );
  const jsonLd = [...listingLd, buildAuthorPersonJsonLd(locale, authorSlug, author)];

  return (
    <Container
      size="lg"
      name="BlogAuthor"
      className="py-12"
      data-cms-record="AuthorRecord"
      data-cms-record-id={author.id}
    >
      <JsonLdScript graph={jsonLd} />
      <BreadcrumbNav
        locale={locale}
        items={crumbsToNavItems([
          { name: homeBreadcrumbLabel(locale), path: `/${locale}` },
          { name: blogLabel, path: blogPath },
          { name: author.authorName, path: authorPath },
        ])}
      />

      <header className="mt-4 flex flex-col gap-6 border-b border-border pb-10 sm:flex-row sm:items-start">
        <div className="shrink-0 overflow-hidden rounded-full border border-border bg-background">
          {avatarMobile?.url ? (
            <DatoResponsivePicture
              mobile={avatarMobile}
              desktop={avatarDesktop}
              className="size-28 object-cover sm:size-32"
              sizes="128px"
              fallbackAlt={author.authorName}
            />
          ) : (
            <div className="flex size-28 items-center justify-center text-xs text-muted-foreground sm:size-32">Sem foto</div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-4">
          <div>
            <h1 className="type-display">{author.authorName}</h1>
            {role ? <p className="mt-2 text-sm text-muted-foreground">{role}</p> : null}
            {socialHref ? (
              <p className="mt-2 text-sm">
                <a href={socialHref} className="font-medium text-foreground underline underline-offset-4 hover:no-underline" rel="noopener noreferrer" target="_blank">
                {social?.plataforma?.trim() ? social.plataforma : "Perfil"}
                </a>
              </p>
            ) : null}
          </div>
          {bioData ? (
            <div className="type-body">
              <StructuredTextRenderer data={bioData} contentLinkGroup={isEnabled} locale={locale} />
            </div>
          ) : null}
        </div>
      </header>

      <section data-ui-section="AuthorPosts" className="mt-10" aria-labelledby="autor-artigos">
        <h2 id="autor-artigos" className="type-heading">
          Artigos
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
