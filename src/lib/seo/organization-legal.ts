import type { GlobalSettingRecord } from "@/infra/datocms/types-global-setting";
import { isSafeExternalHref } from "@/lib/datocms/link-block";

export type OrganizationLegal = {
  legalName?: string;
  taxId?: string;
  address?: string;
  supportEmail?: string;
  supportPhone?: string;
  sameAs: string[];
};

function trimOrUndefined(value: string | null | undefined): string | undefined {
  const t = value?.trim();
  return t ? t : undefined;
}

/** Parse `same_as` text (one URL per line) into safe absolute https URLs. */
export function parseSameAsLines(raw: string | null | undefined): string[] {
  if (!raw?.trim()) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const url = line.trim();
    if (!url || !isSafeExternalHref(url) || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

/**
 * Maps optional `global_setting` legal fields for footer + Organization JSON-LD.
 * Empty CMS values → omitted keys (never invent a CNPJ).
 */
export function organizationLegalFromGlobalSetting(
  setting: Pick<
    GlobalSettingRecord,
    "legalName" | "taxId" | "address" | "supportEmail" | "supportPhone" | "sameAs"
  > | null | undefined,
): OrganizationLegal {
  return {
    legalName: trimOrUndefined(setting?.legalName),
    taxId: trimOrUndefined(setting?.taxId),
    address: trimOrUndefined(setting?.address),
    supportEmail: trimOrUndefined(setting?.supportEmail),
    supportPhone: trimOrUndefined(setting?.supportPhone),
    sameAs: parseSameAsLines(setting?.sameAs),
  };
}

export function organizationLegalHasVisibleFields(legal: OrganizationLegal): boolean {
  return Boolean(
    legal.legalName || legal.taxId || legal.address || legal.supportEmail || legal.supportPhone,
  );
}
