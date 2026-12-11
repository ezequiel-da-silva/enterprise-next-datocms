import { DEFAULT_APP_LOCALE } from "@/constants/i18n";
import { getSearchPage, searchPagePath } from "@/infra/datocms/get-search-page";
import { INCLUDE_DRAFTS_PUBLIC } from "@/lib/datocms/include-drafts";
import { readSearchQuery, searchResultsPath } from "@/lib/datocms/search-query";
import { permanentRedirect } from "next/navigation";

type BuscaRedirectProps = {
  searchParams: Promise<{ q?: string }>;
};

/** Compat: `/busca` aponta para a Page configurada em Global setting. */
export default async function BuscaRedirectPage({ searchParams }: BuscaRedirectProps) {
  const page = await getSearchPage(DEFAULT_APP_LOCALE, INCLUDE_DRAFTS_PUBLIC);
  const query = readSearchQuery((await searchParams).q);
  permanentRedirect(searchResultsPath(searchPagePath(DEFAULT_APP_LOCALE, page), query));
}
