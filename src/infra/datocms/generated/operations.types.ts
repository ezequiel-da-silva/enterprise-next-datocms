/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import type * as Types from './schema.types';

export type AllRedirectsQueryVariables = Exact<{ [key: string]: never; }>;


export type AllRedirectsQuery = { allRedirects: Array<{ id: string, fromPathRedirect: string | null, toPathRedirect: string | null, statusRedirect: string | null }> };

export type CollectionPageByHandleQueryVariables = Exact<{
  handle: string;
  locale: Types.SiteLocale;
}>;


export type CollectionPageByHandleQuery = { collectionPage: { id: string, title: string | null, description: string | null, shopifyHandle: string | null, shopifyCollectionId: string | null, seo: { title: string | null, description: string | null, twitterCard: string | null, noIndex: boolean | null, image: { url: string, alt: string | null, width: number | null, height: number | null } | null } | null, _seoMetaTags: Array<{ attributes: Record<string, string> | null, content: string | null, tag: string }> } | null, _site: { faviconMetaTags: Array<{ attributes: Record<string, string> | null, content: string | null, tag: string }> } };

export type AuthorCardFragmentFragment = { id: string, authorName: string | null, authorSlug: string | null, authorRole: string | null, avatarBio: { __typename: 'ImageBlockRecord', id: string, asset: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null, authorSocialLinks: Array<{ id: string, plataforma: string | null, url: string | null, openInNewTab: boolean, linkAria: string | null, image: { url: string, alt: string | null, width: number | null, height: number | null } | null }> };

export type CarouselSettingBlockFragmentFragment = { __typename: 'CarouselSettingRecord', id: string, autoplay: boolean, autoplayInterval: number | null, showArrows: boolean, showDots: boolean, loop: boolean };

export type ContactFormSectionBlockFragmentFragment = { id: string, hasTextHeader: boolean, successMessage: string | null, privacyNote: string | null, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, intro: { value: unknown, blocks: Array<string>, inlineBlocks: Array<string>, links: Array<{ __typename: 'PageRecord', id: string, title: string | null, slug: string | null }> } | null };

export type ContentListingSectionBlockFragmentFragment = { id: string, hasLimit: boolean, limit: number | null, displayType: string | null, initialCount: number | null, loadMoreStep: number | null, loadMoreLabel: string | null, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, listingConfig:
    | { __typename: 'BlogListingConfigRecord', id: string, fetchMode: string | null, filterDisplay: string | null, allCategoriesLabel: string | null, showSortTabs: boolean, selectedCategories: Array<{ id: string, categoryName: string | null, categorySlug: string | null, categoryColor: { hex: string } | null }>, manualPosts: Array<{ id: string, _firstPublishedAt: string, _updatedAt: string, postTitle: string | null, postSlug: string | null, excerpt: string | null, postAuthor: { authorName: string | null } | null, postCategory: Array<{ id: string, categoryName: string | null, categorySlug: string | null, categoryColor: { hex: string } | null }>, coverImage: { __typename: 'CardImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null }> }
    | { __typename: 'ShopifyListingConfigRecord', id: string, fetchMode: string | null, collectionFilter: string | null, sourceCollection: { shopifyHandle: string | null } | null, selectedProducts: Array<{ title: string | null, shopifyHandle: string | null }> }
   | null, carouselOptions: Array<{ __typename: 'CarouselSettingRecord', id: string, autoplay: boolean, autoplayInterval: number | null, showArrows: boolean, showDots: boolean, loop: boolean }> };

export type CtaBannerBlockFieldsFragment = { id: string, hasEyebrow: boolean, eyebrow: string | null, advancedOptions: boolean, variant: string | null, bgTheme: string | null, hasImage: boolean, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, buttons: Array<{ __typename: 'LinkRecord', id: string, ctaLabel: string | null, typeContent: string | null, externalLink: string | null, openInNewTab: boolean, ctaLinkAria: string | null, internalLinkPage: { __typename: 'PageRecord', slug: string | null } | null, internalLinkPost: { __typename: 'PostRecord', postSlug: string | null } | null, internalLinkCategory: { __typename: 'CategoryRecord', categorySlug: string | null } | null, internalLinkAuthor: { __typename: 'AuthorRecord', authorSlug: string | null } | null, internalLinkProduct: { __typename: 'ProductPageRecord', shopifyHandle: string | null, title: string | null } | null, internalLinkCollection: { __typename: 'CollectionPageRecord', shopifyHandle: string | null, title: string | null } | null }>, imageBanner: Array<{ __typename: 'BannerImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null }> };

export type FeatureGridBlockFragmentFragment = { id: string, advancedOptions: boolean, variant: string | null, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, carouselOptions: Array<{ __typename: 'CarouselSettingRecord', id: string, autoplay: boolean, autoplayInterval: number | null, showArrows: boolean, showDots: boolean, loop: boolean }>, itemsFeatureGrid: Array<{ __typename: 'CardRecord', id: string, cardSource: string | null, titleCard: string | null, hasIcon: boolean, iconCard: unknown, hasDescription: boolean, descriptionCard: string | null, hasImage: boolean, hasLink: boolean, sourceProduct: { shopifyHandle: string | null, title: string | null } | null, sourceCollection: { shopifyHandle: string | null, title: string | null } | null, imageCard: { __typename: 'CardImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null, linkCard: { __typename: 'LinkRecord', id: string, ctaLabel: string | null, typeContent: string | null, externalLink: string | null, openInNewTab: boolean, ctaLinkAria: string | null, internalLinkPage: { __typename: 'PageRecord', slug: string | null } | null, internalLinkPost: { __typename: 'PostRecord', postSlug: string | null } | null, internalLinkCategory: { __typename: 'CategoryRecord', categorySlug: string | null } | null, internalLinkAuthor: { __typename: 'AuthorRecord', authorSlug: string | null } | null, internalLinkProduct: { __typename: 'ProductPageRecord', shopifyHandle: string | null, title: string | null } | null, internalLinkCollection: { __typename: 'CollectionPageRecord', shopifyHandle: string | null, title: string | null } | null } | null }> };

export type LogoGridBlockFragmentFragment = { id: string, grayscale: boolean, layoutStyle: string | null, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, logos: Array<{ __typename: 'ImageBlockRecord', id: string, asset: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null }> };

export type PostCardFieldsFragment = { id: string, _firstPublishedAt: string, _updatedAt: string, postTitle: string | null, postSlug: string | null, excerpt: string | null, postAuthor: { authorName: string | null } | null, postCategory: Array<{ id: string, categoryName: string | null, categorySlug: string | null, categoryColor: { hex: string } | null }>, coverImage: { __typename: 'CardImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null };

export type PricingSectionBlockFragmentFragment = { id: string, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, plans: Array<{ __typename: 'PricingCardRecord', id: string, name: string | null, hasDescription: boolean, description: string | null, priceType: string | null, currency: string | null, amount: number | null, billingPeriod: string | null, isPopular: boolean, features: string | null, hasButton: boolean, ctaButton: Array<{ __typename: 'LinkRecord', id: string, ctaLabel: string | null, typeContent: string | null, externalLink: string | null, openInNewTab: boolean, ctaLinkAria: string | null, internalLinkPage: { __typename: 'PageRecord', slug: string | null } | null, internalLinkPost: { __typename: 'PostRecord', postSlug: string | null } | null, internalLinkCategory: { __typename: 'CategoryRecord', categorySlug: string | null } | null, internalLinkAuthor: { __typename: 'AuthorRecord', authorSlug: string | null } | null, internalLinkProduct: { __typename: 'ProductPageRecord', shopifyHandle: string | null, title: string | null } | null, internalLinkCollection: { __typename: 'CollectionPageRecord', shopifyHandle: string | null, title: string | null } | null }> }> };

export type ReviewsSectionBlockFragmentFragment = { id: string, allowSubmissions: boolean, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, reviews: Array<{ id: string, authorName: string | null, rating: number | null, comment: string | null, authorAvatar: { url: string, alt: string | null, width: number | null, height: number | null } | null }> };

export type SearchSectionBlockFragmentFragment = { id: string, hasTextHeader: boolean, placeholder: string | null, submitLabel: string | null, emptyHint: string | null, noResults: string | null, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, intro: { value: unknown, blocks: Array<string>, inlineBlocks: Array<string>, links: Array<{ __typename: 'PageRecord', id: string, title: string | null, slug: string | null }> } | null };

export type FileAssetFieldsFragment = { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null };

export type HeroImageBlockFieldsFragment = { __typename: 'HeroImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null };

export type CardImageBlockFieldsFragment = { __typename: 'CardImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null };

export type BannerImageBlockFieldsFragment = { __typename: 'BannerImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null };

export type StatsSectionBlockFragmentFragment = { id: string, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, stats: Array<{ __typename: 'StatCardRecord', id: string, value: string | null, label: string | null, hasDescription: boolean, description: string | null }> };

export type StepsSectionBlockFragmentFragment = { id: string, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, steps: Array<{ __typename: 'StepCardRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasImage: boolean, mediaImage: Array<{ __typename: 'CardImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null }> }> };

export type TabsSectionBlockFragmentFragment = { id: string, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, tabs: Array<{ __typename: 'TabItemRecord', id: string, labelTab: string | null, title: string | null, hasDescription: boolean, description: string | null, hasLink: boolean, hasImage: boolean, ctaLink: { __typename: 'LinkRecord', id: string, ctaLabel: string | null, typeContent: string | null, externalLink: string | null, openInNewTab: boolean, ctaLinkAria: string | null, internalLinkPage: { __typename: 'PageRecord', slug: string | null } | null, internalLinkPost: { __typename: 'PostRecord', postSlug: string | null } | null, internalLinkCategory: { __typename: 'CategoryRecord', categorySlug: string | null } | null, internalLinkAuthor: { __typename: 'AuthorRecord', authorSlug: string | null } | null, internalLinkProduct: { __typename: 'ProductPageRecord', shopifyHandle: string | null, title: string | null } | null, internalLinkCollection: { __typename: 'CollectionPageRecord', shopifyHandle: string | null, title: string | null } | null } | null, mediaImage: { __typename: 'CardImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null }> };

export type TeamSectionBlockFragmentFragment = { id: string, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, members: Array<{ id: string, authorName: string | null, authorSlug: string | null, authorRole: string | null, avatarBio: { __typename: 'ImageBlockRecord', id: string, asset: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null, authorSocialLinks: Array<{ id: string, plataforma: string | null, url: string | null, openInNewTab: boolean, linkAria: string | null, image: { url: string, alt: string | null, width: number | null, height: number | null } | null }> }> };

export type TextHeaderBlockFragmentFragment = { __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null };

type TextSectionMediaBlocks_AuthorRecord_Fragment = { __typename: 'AuthorRecord', id: string };

type TextSectionMediaBlocks_BannerImageBlockRecord_Fragment = { __typename: 'BannerImageBlockRecord', id: string };

type TextSectionMediaBlocks_BlogListingConfigRecord_Fragment = { __typename: 'BlogListingConfigRecord', id: string };

type TextSectionMediaBlocks_CardImageBlockRecord_Fragment = { __typename: 'CardImageBlockRecord', id: string };

type TextSectionMediaBlocks_CardRecord_Fragment = { __typename: 'CardRecord', id: string };

type TextSectionMediaBlocks_CarouselSettingRecord_Fragment = { __typename: 'CarouselSettingRecord', id: string };

type TextSectionMediaBlocks_CategoryRecord_Fragment = { __typename: 'CategoryRecord', id: string };

type TextSectionMediaBlocks_CollectionPageRecord_Fragment = { __typename: 'CollectionPageRecord', id: string };

type TextSectionMediaBlocks_ColorThemeRecord_Fragment = { __typename: 'ColorThemeRecord', id: string };

type TextSectionMediaBlocks_ContactFormSectionRecord_Fragment = { __typename: 'ContactFormSectionRecord', id: string };

type TextSectionMediaBlocks_ContentListingSectionRecord_Fragment = { __typename: 'ContentListingSectionRecord', id: string };

type TextSectionMediaBlocks_CtaBannerRecord_Fragment = { __typename: 'CtaBannerRecord', id: string };

type TextSectionMediaBlocks_FaqGroupRecord_Fragment = { __typename: 'FaqGroupRecord', id: string };

type TextSectionMediaBlocks_FaqItemRecord_Fragment = { __typename: 'FaqItemRecord', id: string };

type TextSectionMediaBlocks_FeatureGridRecord_Fragment = { __typename: 'FeatureGridRecord', id: string };

type TextSectionMediaBlocks_GlobalSettingRecord_Fragment = { __typename: 'GlobalSettingRecord', id: string };

type TextSectionMediaBlocks_HeroImageBlockRecord_Fragment = { __typename: 'HeroImageBlockRecord', id: string };

type TextSectionMediaBlocks_HeroSectionRecord_Fragment = { __typename: 'HeroSectionRecord', id: string };

type TextSectionMediaBlocks_ImageBlockRecord_Fragment = { __typename: 'ImageBlockRecord', id: string, asset: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null };

type TextSectionMediaBlocks_ImageGalleryBlockRecord_Fragment = { __typename: 'ImageGalleryBlockRecord', id: string, assets: Array<{ url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null }> };

type TextSectionMediaBlocks_LegalPageRecord_Fragment = { __typename: 'LegalPageRecord', id: string };

type TextSectionMediaBlocks_LinkRecord_Fragment = { __typename: 'LinkRecord', id: string };

type TextSectionMediaBlocks_LogoGridRecord_Fragment = { __typename: 'LogoGridRecord', id: string };

type TextSectionMediaBlocks_MarketPolicyRecord_Fragment = { __typename: 'MarketPolicyRecord', id: string };

type TextSectionMediaBlocks_NavItemModularRecord_Fragment = { __typename: 'NavItemModularRecord', id: string };

type TextSectionMediaBlocks_NavItemSimpleRecord_Fragment = { __typename: 'NavItemSimpleRecord', id: string };

type TextSectionMediaBlocks_NavMegaMenuCampaignRecord_Fragment = { __typename: 'NavMegaMenuCampaignRecord', id: string };

type TextSectionMediaBlocks_NavMegaMenuCategoryRecord_Fragment = { __typename: 'NavMegaMenuCategoryRecord', id: string };

type TextSectionMediaBlocks_NavigationMegaMenuRecord_Fragment = { __typename: 'NavigationMegaMenuRecord', id: string };

type TextSectionMediaBlocks_NavigationRecord_Fragment = { __typename: 'NavigationRecord', id: string };

type TextSectionMediaBlocks_PageRecord_Fragment = { __typename: 'PageRecord', id: string };

type TextSectionMediaBlocks_PostRecord_Fragment = { __typename: 'PostRecord', id: string };

type TextSectionMediaBlocks_PricingCardRecord_Fragment = { __typename: 'PricingCardRecord', id: string };

type TextSectionMediaBlocks_PricingSectionRecord_Fragment = { __typename: 'PricingSectionRecord', id: string };

type TextSectionMediaBlocks_ProductPageRecord_Fragment = { __typename: 'ProductPageRecord', id: string };

type TextSectionMediaBlocks_ProductQuestionRecord_Fragment = { __typename: 'ProductQuestionRecord', id: string };

type TextSectionMediaBlocks_ProductReviewRecord_Fragment = { __typename: 'ProductReviewRecord', id: string };

type TextSectionMediaBlocks_RedirectRecord_Fragment = { __typename: 'RedirectRecord', id: string };

type TextSectionMediaBlocks_ReviewsSectionRecord_Fragment = { __typename: 'ReviewsSectionRecord', id: string };

type TextSectionMediaBlocks_SchemaMigrationRecord_Fragment = { __typename: 'SchemaMigrationRecord', id: string };

type TextSectionMediaBlocks_SearchSectionRecord_Fragment = { __typename: 'SearchSectionRecord', id: string };

type TextSectionMediaBlocks_ShopifyListingConfigRecord_Fragment = { __typename: 'ShopifyListingConfigRecord', id: string };

type TextSectionMediaBlocks_SocialLinkRecord_Fragment = { __typename: 'SocialLinkRecord', id: string };

type TextSectionMediaBlocks_StatCardRecord_Fragment = { __typename: 'StatCardRecord', id: string };

type TextSectionMediaBlocks_StatsSectionRecord_Fragment = { __typename: 'StatsSectionRecord', id: string };

type TextSectionMediaBlocks_StepCardRecord_Fragment = { __typename: 'StepCardRecord', id: string };

type TextSectionMediaBlocks_StepsSectionRecord_Fragment = { __typename: 'StepsSectionRecord', id: string };

type TextSectionMediaBlocks_TabItemRecord_Fragment = { __typename: 'TabItemRecord', id: string };

type TextSectionMediaBlocks_TabsSectionRecord_Fragment = { __typename: 'TabsSectionRecord', id: string };

type TextSectionMediaBlocks_TeamSectionRecord_Fragment = { __typename: 'TeamSectionRecord', id: string };

type TextSectionMediaBlocks_TextHeaderRecord_Fragment = { __typename: 'TextHeaderRecord', id: string };

type TextSectionMediaBlocks_TextSectionRecord_Fragment = { __typename: 'TextSectionRecord', id: string };

type TextSectionMediaBlocks_UiStringRecord_Fragment = { __typename: 'UiStringRecord', id: string };

type TextSectionMediaBlocks_UserReviewRecord_Fragment = { __typename: 'UserReviewRecord', id: string };

type TextSectionMediaBlocks_VideoBlockRecord_Fragment = { __typename: 'VideoBlockRecord', id: string, _editingUrl?: string | null, asset: { url: string, title: string | null, width: number | null, height: number | null, video: { muxPlaybackId: string, streamingUrl: string, mp4Url: string | null, thumbnailUrl: string, width: number, height: number, duration: number | null } | null } | null };

export type TextSectionMediaBlocksFragment =
  | TextSectionMediaBlocks_AuthorRecord_Fragment
  | TextSectionMediaBlocks_BannerImageBlockRecord_Fragment
  | TextSectionMediaBlocks_BlogListingConfigRecord_Fragment
  | TextSectionMediaBlocks_CardImageBlockRecord_Fragment
  | TextSectionMediaBlocks_CardRecord_Fragment
  | TextSectionMediaBlocks_CarouselSettingRecord_Fragment
  | TextSectionMediaBlocks_CategoryRecord_Fragment
  | TextSectionMediaBlocks_CollectionPageRecord_Fragment
  | TextSectionMediaBlocks_ColorThemeRecord_Fragment
  | TextSectionMediaBlocks_ContactFormSectionRecord_Fragment
  | TextSectionMediaBlocks_ContentListingSectionRecord_Fragment
  | TextSectionMediaBlocks_CtaBannerRecord_Fragment
  | TextSectionMediaBlocks_FaqGroupRecord_Fragment
  | TextSectionMediaBlocks_FaqItemRecord_Fragment
  | TextSectionMediaBlocks_FeatureGridRecord_Fragment
  | TextSectionMediaBlocks_GlobalSettingRecord_Fragment
  | TextSectionMediaBlocks_HeroImageBlockRecord_Fragment
  | TextSectionMediaBlocks_HeroSectionRecord_Fragment
  | TextSectionMediaBlocks_ImageBlockRecord_Fragment
  | TextSectionMediaBlocks_ImageGalleryBlockRecord_Fragment
  | TextSectionMediaBlocks_LegalPageRecord_Fragment
  | TextSectionMediaBlocks_LinkRecord_Fragment
  | TextSectionMediaBlocks_LogoGridRecord_Fragment
  | TextSectionMediaBlocks_MarketPolicyRecord_Fragment
  | TextSectionMediaBlocks_NavItemModularRecord_Fragment
  | TextSectionMediaBlocks_NavItemSimpleRecord_Fragment
  | TextSectionMediaBlocks_NavMegaMenuCampaignRecord_Fragment
  | TextSectionMediaBlocks_NavMegaMenuCategoryRecord_Fragment
  | TextSectionMediaBlocks_NavigationMegaMenuRecord_Fragment
  | TextSectionMediaBlocks_NavigationRecord_Fragment
  | TextSectionMediaBlocks_PageRecord_Fragment
  | TextSectionMediaBlocks_PostRecord_Fragment
  | TextSectionMediaBlocks_PricingCardRecord_Fragment
  | TextSectionMediaBlocks_PricingSectionRecord_Fragment
  | TextSectionMediaBlocks_ProductPageRecord_Fragment
  | TextSectionMediaBlocks_ProductQuestionRecord_Fragment
  | TextSectionMediaBlocks_ProductReviewRecord_Fragment
  | TextSectionMediaBlocks_RedirectRecord_Fragment
  | TextSectionMediaBlocks_ReviewsSectionRecord_Fragment
  | TextSectionMediaBlocks_SchemaMigrationRecord_Fragment
  | TextSectionMediaBlocks_SearchSectionRecord_Fragment
  | TextSectionMediaBlocks_ShopifyListingConfigRecord_Fragment
  | TextSectionMediaBlocks_SocialLinkRecord_Fragment
  | TextSectionMediaBlocks_StatCardRecord_Fragment
  | TextSectionMediaBlocks_StatsSectionRecord_Fragment
  | TextSectionMediaBlocks_StepCardRecord_Fragment
  | TextSectionMediaBlocks_StepsSectionRecord_Fragment
  | TextSectionMediaBlocks_TabItemRecord_Fragment
  | TextSectionMediaBlocks_TabsSectionRecord_Fragment
  | TextSectionMediaBlocks_TeamSectionRecord_Fragment
  | TextSectionMediaBlocks_TextHeaderRecord_Fragment
  | TextSectionMediaBlocks_TextSectionRecord_Fragment
  | TextSectionMediaBlocks_UiStringRecord_Fragment
  | TextSectionMediaBlocks_UserReviewRecord_Fragment
  | TextSectionMediaBlocks_VideoBlockRecord_Fragment
;

export type TextSectionBlockFragmentFragment = { id: string, hasTextHeader: boolean, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, body: { value: unknown, inlineBlocks: Array<string>, links: Array<{ __typename: 'PageRecord', id: string, title: string | null, slug: string | null }>, blocks: Array<
      | { __typename: 'ImageBlockRecord', id: string, asset: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null }
      | { __typename: 'ImageGalleryBlockRecord', id: string, assets: Array<{ url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null }> }
      | { __typename: 'VideoBlockRecord', id: string, _editingUrl?: string | null, asset: { url: string, title: string | null, width: number | null, height: number | null, video: { muxPlaybackId: string, streamingUrl: string, mp4Url: string | null, thumbnailUrl: string, width: number, height: number, duration: number | null } | null } | null }
    > } | null };

export type GetBlogIndexPageQueryVariables = Exact<{
  locale: Types.SiteLocale;
}>;


export type GetBlogIndexPageQuery = { globalSetting: { blogPage: { id: string, title: string | null, slug: string | null } | null } | null };

export type GetCollectionsIndexPageQueryVariables = Exact<{
  locale: Types.SiteLocale;
}>;


export type GetCollectionsIndexPageQuery = { globalSetting: { collectionsPage: { id: string, title: string | null, slug: string | null } | null } | null };

export type GetContactPageQueryVariables = Exact<{
  locale: Types.SiteLocale;
}>;


export type GetContactPageQuery = { globalSetting: { contactPage: { id: string, title: string | null, slug: string | null } | null } | null };

export type GetProductsIndexPageQueryVariables = Exact<{
  locale: Types.SiteLocale;
}>;


export type GetProductsIndexPageQuery = { globalSetting: { productsPage: { id: string, title: string | null, slug: string | null } | null } | null };

export type GetSearchPageQueryVariables = Exact<{
  locale: Types.SiteLocale;
}>;


export type GetSearchPageQuery = { globalSetting: { searchPage: { id: string, title: string | null, slug: string | null } | null } | null };

export type LegalPageBySlugQueryVariables = Exact<{
  slug: string;
  locale: Types.SiteLocale;
}>;


export type LegalPageBySlugQuery = { legalPage: { id: string, title: string | null, slug: string | null, content: { value: unknown, blocks: Array<string>, inlineBlocks: Array<string>, links: Array<
        | { __typename: 'LegalPageRecord', id: string, title: string | null, slug: string | null }
        | { __typename: 'PageRecord', id: string, title: string | null, slug: string | null }
      > } | null, seoSettingsSocial: { title: string | null, description: string | null, twitterCard: string | null, noIndex: boolean | null, image: { url: string, alt: string | null, width: number | null, height: number | null } | null } | null, _seoMetaTags: Array<{ tag: string, attributes: Record<string, string> | null, content: string | null }> } | null, _site: { faviconMetaTags: Array<{ tag: string, attributes: Record<string, string> | null, content: string | null }> } };

export type ListCollectionHandlesQueryVariables = Exact<{ [key: string]: never; }>;


export type ListCollectionHandlesQuery = { allCollectionPages: Array<{ shopifyHandle: string | null, _updatedAt: string }> };

export type ListCollectionPagesQueryVariables = Exact<{
  locale: Types.SiteLocale;
}>;


export type ListCollectionPagesQuery = { allCollectionPages: Array<{ title: string | null, shopifyHandle: string | null }> };

export type ListLegalPageSlugsQueryVariables = Exact<{ [key: string]: never; }>;


export type ListLegalPageSlugsQuery = { allLegalPages: Array<{ slug: string | null, _updatedAt: string, seoSettingsSocial: { noIndex: boolean | null } | null }> };

export type ListProductHandlesQueryVariables = Exact<{ [key: string]: never; }>;


export type ListProductHandlesQuery = { allProductPages: Array<{ shopifyHandle: string | null, _updatedAt: string }> };

export type ListProductPagesQueryVariables = Exact<{
  locale: Types.SiteLocale;
}>;


export type ListProductPagesQuery = { allProductPages: Array<{ title: string | null, shopifyHandle: string | null, badge: string | null, profile: string | null, terrain: string | null, flex: number | null, baseImage: { url: string, alt: string | null, width: number | null, height: number | null } | null, reviews: Array<{ rating: number | null }> }> };

export type PageBySlugQueryVariables = Exact<{
  slug: string;
  locale: Types.SiteLocale;
  withEditingUrl: boolean;
}>;


export type PageBySlugQuery = { page: { id: string, title: string | null, slug: string | null, heroPage: { __typename: 'HeroSectionRecord', id: string, layoutHero: string | null, titleHero: string | null, showButton: boolean, showImageHero: boolean, showImageOverlay: boolean, subtitleHero: { value: unknown, blocks: Array<string>, links: Array<string>, inlineBlocks: Array<string> } | null, buttonHero: Array<{ __typename: 'LinkRecord', id: string, ctaLabel: string | null, typeContent: string | null, externalLink: string | null, openInNewTab: boolean, ctaLinkAria: string | null, internalLinkPage: { __typename: 'PageRecord', slug: string | null } | null, internalLinkPost: { __typename: 'PostRecord', postSlug: string | null } | null, internalLinkCategory: { __typename: 'CategoryRecord', categorySlug: string | null } | null, internalLinkAuthor: { __typename: 'AuthorRecord', authorSlug: string | null } | null, internalLinkProduct: { __typename: 'ProductPageRecord', shopifyHandle: string | null, title: string | null } | null, internalLinkCollection: { __typename: 'CollectionPageRecord', shopifyHandle: string | null, title: string | null } | null }>, imageHero: { __typename: 'HeroImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null, imageOverlay: { __typename: 'HeroImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null } | null, contentPage: Array<
      | { __typename: 'ContactFormSectionRecord', id: string, hasTextHeader: boolean, successMessage: string | null, privacyNote: string | null, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, intro: { value: unknown, blocks: Array<string>, inlineBlocks: Array<string>, links: Array<{ __typename: 'PageRecord', id: string, title: string | null, slug: string | null }> } | null }
      | { __typename: 'ContentListingSectionRecord', id: string, hasLimit: boolean, limit: number | null, displayType: string | null, initialCount: number | null, loadMoreStep: number | null, loadMoreLabel: string | null, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, listingConfig:
          | { __typename: 'BlogListingConfigRecord', id: string, fetchMode: string | null, filterDisplay: string | null, allCategoriesLabel: string | null, showSortTabs: boolean, selectedCategories: Array<{ id: string, categoryName: string | null, categorySlug: string | null, categoryColor: { hex: string } | null }>, manualPosts: Array<{ id: string, _firstPublishedAt: string, _updatedAt: string, postTitle: string | null, postSlug: string | null, excerpt: string | null, postAuthor: { authorName: string | null } | null, postCategory: Array<{ id: string, categoryName: string | null, categorySlug: string | null, categoryColor: { hex: string } | null }>, coverImage: { __typename: 'CardImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null }> }
          | { __typename: 'ShopifyListingConfigRecord', id: string, fetchMode: string | null, collectionFilter: string | null, sourceCollection: { shopifyHandle: string | null } | null, selectedProducts: Array<{ title: string | null, shopifyHandle: string | null }> }
         | null, carouselOptions: Array<{ __typename: 'CarouselSettingRecord', id: string, autoplay: boolean, autoplayInterval: number | null, showArrows: boolean, showDots: boolean, loop: boolean }> }
      | { __typename: 'CtaBannerRecord', id: string, hasEyebrow: boolean, eyebrow: string | null, advancedOptions: boolean, variant: string | null, bgTheme: string | null, hasImage: boolean, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, buttons: Array<{ __typename: 'LinkRecord', id: string, ctaLabel: string | null, typeContent: string | null, externalLink: string | null, openInNewTab: boolean, ctaLinkAria: string | null, internalLinkPage: { __typename: 'PageRecord', slug: string | null } | null, internalLinkPost: { __typename: 'PostRecord', postSlug: string | null } | null, internalLinkCategory: { __typename: 'CategoryRecord', categorySlug: string | null } | null, internalLinkAuthor: { __typename: 'AuthorRecord', authorSlug: string | null } | null, internalLinkProduct: { __typename: 'ProductPageRecord', shopifyHandle: string | null, title: string | null } | null, internalLinkCollection: { __typename: 'CollectionPageRecord', shopifyHandle: string | null, title: string | null } | null }>, imageBanner: Array<{ __typename: 'BannerImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null }> }
      | { __typename: 'FaqGroupRecord', id: string, advancedOptions: boolean, accordionMode: string | null, openFirstItem: boolean, enableFaqSchema: boolean, headerAlignment: string | null, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, questions: Array<{ id: string, question: { value: unknown } | null, answer: { value: unknown } | null }> }
      | { __typename: 'FeatureGridRecord', id: string, advancedOptions: boolean, variant: string | null, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, carouselOptions: Array<{ __typename: 'CarouselSettingRecord', id: string, autoplay: boolean, autoplayInterval: number | null, showArrows: boolean, showDots: boolean, loop: boolean }>, itemsFeatureGrid: Array<{ __typename: 'CardRecord', id: string, cardSource: string | null, titleCard: string | null, hasIcon: boolean, iconCard: unknown, hasDescription: boolean, descriptionCard: string | null, hasImage: boolean, hasLink: boolean, sourceProduct: { shopifyHandle: string | null, title: string | null } | null, sourceCollection: { shopifyHandle: string | null, title: string | null } | null, imageCard: { __typename: 'CardImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null, linkCard: { __typename: 'LinkRecord', id: string, ctaLabel: string | null, typeContent: string | null, externalLink: string | null, openInNewTab: boolean, ctaLinkAria: string | null, internalLinkPage: { __typename: 'PageRecord', slug: string | null } | null, internalLinkPost: { __typename: 'PostRecord', postSlug: string | null } | null, internalLinkCategory: { __typename: 'CategoryRecord', categorySlug: string | null } | null, internalLinkAuthor: { __typename: 'AuthorRecord', authorSlug: string | null } | null, internalLinkProduct: { __typename: 'ProductPageRecord', shopifyHandle: string | null, title: string | null } | null, internalLinkCollection: { __typename: 'CollectionPageRecord', shopifyHandle: string | null, title: string | null } | null } | null }> }
      | { __typename: 'LogoGridRecord', id: string, grayscale: boolean, layoutStyle: string | null, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, logos: Array<{ __typename: 'ImageBlockRecord', id: string, asset: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null }> }
      | { __typename: 'PricingSectionRecord', id: string, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, plans: Array<{ __typename: 'PricingCardRecord', id: string, name: string | null, hasDescription: boolean, description: string | null, priceType: string | null, currency: string | null, amount: number | null, billingPeriod: string | null, isPopular: boolean, features: string | null, hasButton: boolean, ctaButton: Array<{ __typename: 'LinkRecord', id: string, ctaLabel: string | null, typeContent: string | null, externalLink: string | null, openInNewTab: boolean, ctaLinkAria: string | null, internalLinkPage: { __typename: 'PageRecord', slug: string | null } | null, internalLinkPost: { __typename: 'PostRecord', postSlug: string | null } | null, internalLinkCategory: { __typename: 'CategoryRecord', categorySlug: string | null } | null, internalLinkAuthor: { __typename: 'AuthorRecord', authorSlug: string | null } | null, internalLinkProduct: { __typename: 'ProductPageRecord', shopifyHandle: string | null, title: string | null } | null, internalLinkCollection: { __typename: 'CollectionPageRecord', shopifyHandle: string | null, title: string | null } | null }> }> }
      | { __typename: 'ReviewsSectionRecord', id: string, allowSubmissions: boolean, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, reviews: Array<{ id: string, authorName: string | null, rating: number | null, comment: string | null, authorAvatar: { url: string, alt: string | null, width: number | null, height: number | null } | null }> }
      | { __typename: 'SearchSectionRecord', id: string, hasTextHeader: boolean, placeholder: string | null, submitLabel: string | null, emptyHint: string | null, noResults: string | null, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, intro: { value: unknown, blocks: Array<string>, inlineBlocks: Array<string>, links: Array<{ __typename: 'PageRecord', id: string, title: string | null, slug: string | null }> } | null }
      | { __typename: 'StatsSectionRecord', id: string, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, stats: Array<{ __typename: 'StatCardRecord', id: string, value: string | null, label: string | null, hasDescription: boolean, description: string | null }> }
      | { __typename: 'StepsSectionRecord', id: string, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, steps: Array<{ __typename: 'StepCardRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasImage: boolean, mediaImage: Array<{ __typename: 'CardImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null }> }> }
      | { __typename: 'TabsSectionRecord', id: string, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, tabs: Array<{ __typename: 'TabItemRecord', id: string, labelTab: string | null, title: string | null, hasDescription: boolean, description: string | null, hasLink: boolean, hasImage: boolean, ctaLink: { __typename: 'LinkRecord', id: string, ctaLabel: string | null, typeContent: string | null, externalLink: string | null, openInNewTab: boolean, ctaLinkAria: string | null, internalLinkPage: { __typename: 'PageRecord', slug: string | null } | null, internalLinkPost: { __typename: 'PostRecord', postSlug: string | null } | null, internalLinkCategory: { __typename: 'CategoryRecord', categorySlug: string | null } | null, internalLinkAuthor: { __typename: 'AuthorRecord', authorSlug: string | null } | null, internalLinkProduct: { __typename: 'ProductPageRecord', shopifyHandle: string | null, title: string | null } | null, internalLinkCollection: { __typename: 'CollectionPageRecord', shopifyHandle: string | null, title: string | null } | null } | null, mediaImage: { __typename: 'CardImageBlockRecord', id: string, assetMobile: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null }> }
      | { __typename: 'TeamSectionRecord', id: string, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, members: Array<{ id: string, authorName: string | null, authorSlug: string | null, authorRole: string | null, avatarBio: { __typename: 'ImageBlockRecord', id: string, asset: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null } | null, authorSocialLinks: Array<{ id: string, plataforma: string | null, url: string | null, openInNewTab: boolean, linkAria: string | null, image: { url: string, alt: string | null, width: number | null, height: number | null } | null }> }> }
      | { __typename: 'TextSectionRecord', id: string, hasTextHeader: boolean, textHeaderSection: Array<{ __typename: 'TextHeaderRecord', id: string, title: string | null, hasDescription: boolean, description: string | null, hasSectionId: boolean, sectionId: string | null }>, body: { value: unknown, inlineBlocks: Array<string>, links: Array<{ __typename: 'PageRecord', id: string, title: string | null, slug: string | null }>, blocks: Array<
            | { __typename: 'ImageBlockRecord', id: string, asset: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null, assetDesktop: { url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null } | null }
            | { __typename: 'ImageGalleryBlockRecord', id: string, assets: Array<{ url: string, alt: string | null, width: number | null, height: number | null, blurUpThumb: string | null }> }
            | { __typename: 'VideoBlockRecord', id: string, _editingUrl?: string | null, asset: { url: string, title: string | null, width: number | null, height: number | null, video: { muxPlaybackId: string, streamingUrl: string, mp4Url: string | null, thumbnailUrl: string, width: number, height: number, duration: number | null } | null } | null }
          > } | null }
    >, seoSettingsSocial: { title: string | null, description: string | null, twitterCard: string | null, noIndex: boolean | null, image: { url: string, alt: string | null, width: number | null, height: number | null } | null } | null, _seoMetaTags: Array<{ tag: string, attributes: Record<string, string> | null, content: string | null }>, _allSlugLocales: Array<{ locale: Types.SiteLocale | null, value: string | null }> | null } | null, _site: { faviconMetaTags: Array<{ tag: string, attributes: Record<string, string> | null, content: string | null }> } };

export type ProductPageByHandleQueryVariables = Exact<{
  handle: string;
  locale: Types.SiteLocale;
  withEditingUrl: boolean;
}>;


export type ProductPageByHandleQuery = { productPage: { id: string, title: string | null, description: string | null, profile: string | null, flex: number | null, terrain: string | null, riderLevel: string | null, coreMaterial: string | null, badge: string | null, sizeChart: unknown, shopifyHandle: string | null, shopifyProductId: string | null, _editingUrl?: string | null, baseImage: { url: string, alt: string | null, width: number | null, height: number | null } | null, reviews: Array<{ id: string, authorName: string | null, rating: number | null, title: string | null, comment: string | null, verifiedRider: boolean, date: unknown, _editingUrl?: string | null, media: Array<{ id: string, url: string, alt: string | null, width: number | null, height: number | null }> }>, questions: Array<{ id: string, question: string | null, answer: string | null, _editingUrl?: string | null }>, seo: { title: string | null, description: string | null, twitterCard: string | null, noIndex: boolean | null, image: { url: string, alt: string | null, width: number | null, height: number | null } | null } | null, _seoMetaTags: Array<{ attributes: Record<string, string> | null, content: string | null, tag: string }> } | null, _site: { faviconMetaTags: Array<{ attributes: Record<string, string> | null, content: string | null, tag: string }> } };

export type SearchCatalogQueryVariables = Exact<{
  q: string;
  locale: Types.SiteLocale;
}>;


export type SearchCatalogQuery = { products: Array<{ id: string, title: string | null, shopifyHandle: string | null }>, collections: Array<{ id: string, title: string | null, shopifyHandle: string | null }> };

export type SearchLegalPagesQueryVariables = Exact<{
  q: string;
  locale: Types.SiteLocale;
}>;


export type SearchLegalPagesQuery = { allLegalPages: Array<{ id: string, title: string | null, slug: string | null }> };
