import type { CdaStructuredTextValue } from "datocms-structured-text-utils";
import type { FileFieldLike } from "@/infra/datocms/types-page";

export type GlobalSetting404Image = {
  id: string;
  asset?: FileFieldLike;
  assetDesktop?: FileFieldLike;
} | null;

export type GlobalSettingPageRef = {
  id: string;
  title?: string | null;
  slug?: string | null;
} | null;

export type GlobalSettingRecord = {
  title404?: string | null;
  description404: CdaStructuredTextValue | null;
  image404: GlobalSetting404Image;
  blogPage?: GlobalSettingPageRef;
  contactPage?: GlobalSettingPageRef;
  searchPage?: GlobalSettingPageRef;
  productsPage?: GlobalSettingPageRef;
  collectionsPage?: GlobalSettingPageRef;
  /** Razão Social — omit when empty. */
  legalName?: string | null;
  /** CNPJ / tax ID — omit when empty; never invent. */
  taxId?: string | null;
  address?: string | null;
  supportEmail?: string | null;
  supportPhone?: string | null;
  /** One URL per line; merged with Navigation social links for Organization.sameAs. */
  sameAs?: string | null;
};

export type GetGlobalSettingsQueryResult = {
  globalSetting: GlobalSettingRecord | null;
};
