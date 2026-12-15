import { getDefaultOpenGraphImage, getSiteBaseUrl } from "@/lib/seo/site-config";
import { searchResultsPath } from "@/lib/datocms/search-query";
import type { AppLocale } from "@/constants/i18n";
import { buildHreflangAlternates } from "@/lib/seo/hreflang";
import { appLocaleFromPath, openGraphAlternateLocales, openGraphLocale } from "@/lib/seo/locale-tags";
import type { Metadata } from "next";
import { toNextMetadata, type TitleMetaLinkTag } from "react-datocms/seo";
import type { SeoSettingsSocial } from "@/infra/datocms/types-page";
import {
  resolveSpecializedImage,
  type SpecializedImageBlockLike,
} from "@/lib/datocms/resolve-specialized-image";

/** Hero / cover quando o campo SEO de imagem está vazio. */
export function cmsContentOgImage(input: {
  hero?: {
    imageHero?: SpecializedImageBlockLike;
    imageOverlay?: SpecializedImageBlockLike;
  } | null;
  cover?: SpecializedImageBlockLike;
}): string | undefined {
  return (
    resolveSpecializedImage(input.hero?.imageHero).mobile?.url?.trim() ||
    resolveSpecializedImage(input.hero?.imageOverlay).mobile?.url?.trim() ||
    resolveSpecializedImage(input.cover).mobile?.url?.trim() ||
    undefined
  );
}

type BuildArgs = {
  path: string;
  seoMetaTags: TitleMetaLinkTag[] | null | undefined;
  faviconMetaTags: TitleMetaLinkTag[] | null | undefined;
  seoSettingsSocial?: SeoSettingsSocial;
  /** Same logical page in other locales (hreflang). */
  hreflangPaths?: Partial<Record<AppLocale, string>>;
  /**
   * Título do próprio registo (ex. `page.title`). Usado quando o campo SEO está vazio —
   * sem isto o Dato devolve o fallback global e todas as páginas ficam com o mesmo `<title>`.
   */
  fallbackTitle?: string | null;
  /** Hero, cover ou outro asset quando `seoSettingsSocial.image` está vazio. */
  fallbackOgImage?: string | null;
  /** Usada quando nem o campo SEO nem `_seoMetaTags` trazem descrição (ex.: PDP sem copy). */
  fallbackDescription?: string | null;
  /**
   * Open Graph type. Default `website` (overrides Dato `_seoMetaTags` `og:type`).
   * Pass `article` for blog posts; `product` for PDPs (`other["og:type"]` — Next’s
   * `openGraph.type` union has no `"product"`).
   */
  openGraphType?: "website" | "article" | "product";
};

/**
 * `_seoMetaTags` já incorpora o campo `seo_settings_social` + preferências globais (DatoCMS).
 * `toNextMetadata` cobre Open Graph e Twitter; reforçamos campos crus do SEO field quando preenchidos.
 */
export function buildDatoPageMetadata({
  path,
  seoMetaTags,
  faviconMetaTags,
  seoSettingsSocial,
  hreflangPaths,
  fallbackTitle,
  fallbackOgImage,
  fallbackDescription,
  openGraphType = "website",
}: BuildArgs): Metadata {
  const baseUrl = getSiteBaseUrl();
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const canonical = new URL(canonicalPath, baseUrl).toString();

  const tags = [...(seoMetaTags ?? []), ...(faviconMetaTags ?? [])];
  const fromTags = toNextMetadata(tags) as Metadata;

  const s = seoSettingsSocial;
  const fromField: Metadata = {};
  const description =
    s?.description?.trim() || (fromTags.description ? undefined : fallbackDescription?.trim()) || undefined;

  const resolvedTitle = s?.title?.trim() || fallbackTitle?.trim() || "";
  const pageLocale = appLocaleFromPath(canonicalPath);
  const alternateLocale = openGraphAlternateLocales(pageLocale, hreflangPaths);

  const openGraph: NonNullable<Metadata["openGraph"]> = {
    ...fromTags.openGraph,
    url: canonical,
    locale: openGraphLocale(pageLocale),
    ...(alternateLocale ? { alternateLocale } : {}),
    /* Always set for website/article — do not inherit Dato `og:type=article` on non-posts.
     * `product` is emitted via `other` (Next Metadata has no openGraph.type "product"). */
    type: openGraphType === "product" ? "website" : openGraphType,
  };
  if (openGraphType === "product") {
    delete (openGraph as { type?: string }).type;
  }
  const twitterBase = typeof fromTags.twitter === "object" && fromTags.twitter ? fromTags.twitter : {};
  const twitterTitle = resolvedTitle ? { title: resolvedTitle } : {};
  const twitterCard = s?.twitterCard as "summary" | "summary_large_image" | "player" | "app" | undefined;
  let hasOpenGraph = true;

  if (s?.noIndex) {
    fromField.robots = { index: false, follow: true };
  }
  if (resolvedTitle) {
    fromField.title = resolvedTitle;
    openGraph.title = resolvedTitle;
    hasOpenGraph = true;
  }
  if (description) {
    fromField.description = description;
    openGraph.description = description;
    hasOpenGraph = true;
  }
  if (s?.image?.url) {
    openGraph.images = [
      {
        url: s.image.url,
        alt: s.image.alt ?? undefined,
        width: s.image.width ?? undefined,
        height: s.image.height ?? undefined,
      },
    ];
    hasOpenGraph = true;
  } else {
    const fallback = fallbackOgImage?.trim() || getDefaultOpenGraphImage();
    if (fallback) {
      openGraph.images = [{ url: fallback, alt: resolvedTitle || undefined }];
      hasOpenGraph = true;
    }
  }

  if (hasOpenGraph) {
    fromField.openGraph = openGraph;
  }

  const twitterDescription = description ? { description } : {};
  const resolvedOgUrl =
    s?.image?.url || fallbackOgImage?.trim() || getDefaultOpenGraphImage() || undefined;
  const twitterImages = resolvedOgUrl ? { images: [resolvedOgUrl] } : {};
  const inferredCard = resolvedOgUrl ? ("summary_large_image" as const) : ("summary" as const);
  /* `card` discrimina a união Twitter do Next — precisa de ser um literal na criação do objeto. */
  if (twitterCard) {
    fromField.twitter = {
      ...twitterBase,
      ...twitterTitle,
      ...twitterDescription,
      ...twitterImages,
      card: twitterCard,
    };
  } else if (resolvedTitle || description || resolvedOgUrl) {
    fromField.twitter = {
      ...twitterBase,
      ...twitterTitle,
      ...twitterDescription,
      ...twitterImages,
      card: inferredCard,
    };
  }

  const hreflang = hreflangPaths ? buildHreflangAlternates(hreflangPaths) : undefined;

  /* Drop robots from Dato `_seoMetaTags` so we never emit conflicting duplicate meta robots. */
  const fromTagsWithoutRobots = { ...fromTags };
  delete fromTagsWithoutRobots.robots;

  return {
    ...fromTagsWithoutRobots,
    ...fromField,
    ...(openGraphType === "product" ? { other: { "og:type": "product" } } : {}),
    metadataBase: new URL(`${baseUrl}/`),
    alternates: {
      canonical,
      ...hreflang,
    },
  };
}

/** Resultados `?q=` não devem ser indexados; o canonical inclui a query. */
export function withSearchQueryNoIndex(meta: Metadata, canonicalPath: string, query: string): Metadata {
  const path = searchResultsPath(canonicalPath, query);
  const canonical = new URL(path, getSiteBaseUrl()).toString();
  return {
    ...meta,
    robots: {
      index: false,
      follow: true,
      googleBot: {
        index: false,
        follow: true,
      },
    },
    alternates: {
      ...meta.alternates,
      canonical,
    },
  };
}

/** PLP with facets / non-default sort / page>1: noindex,follow; keep the clean canonical. */
export function withCatalogListingNoIndex(meta: Metadata): Metadata {
  return {
    ...meta,
    robots: {
      index: false,
      follow: true,
      googleBot: {
        index: false,
        follow: true,
      },
    },
  };
}

/** PDP when Shopify status is ARCHIVED or DRAFT: noindex,nofollow. */
export function withProductUnavailableNoIndex(meta: Metadata): Metadata {
  return {
    ...meta,
    robots: {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    },
  };
}
