import { Container } from "@/components/atoms/container";
import type { CatalogProductCardQuickAdd } from "@/components/patterns/catalog-product-card";
import { SearchForm } from "@/components/patterns/search-form";
import { SearchResults } from "@/components/patterns/search-results";
import { SearchResultsTracker } from "@/components/patterns/search-results-tracker";
import { SearchSkeleton } from "@/components/patterns/search-skeleton";
import { SectionTextHeader } from "@/components/patterns/section-text-header";
import { StructuredTextRenderer } from "@/components/patterns/structured-text-renderer";
import type { AppLocale } from "@/constants/i18n";
import type { SearchResultsPayload } from "@/lib/datocms/search-hit";
import type { SearchSectionBlockRecord } from "@/infra/datocms/types-page";
import { readCdaBool, readCdaString } from "@/lib/datocms/cda-field";
import { cmsBlockAttrs } from "@/lib/datocms/cms-block-attrs";
import {
  isLegacyEditorialSearchCopy,
  PRODUCT_SEARCH_LEAD,
  resolveProductSearchCopy,
  resolveSearchIntroLead,
} from "@/lib/datocms/search-copy";
import { sectionLandmarkProps, textHeaderFromRecord } from "@/lib/datocms/resolve-text-header";
import type { CdaStructuredTextValue } from "datocms-structured-text-utils";
import { Suspense } from "react";

type SearchSectionBlockProps = {
  record: SearchSectionBlockRecord;
  locale: AppLocale;
  contentLinkGroup?: boolean;
  formAction: string;
  query: string;
  results?: SearchResultsPayload | Promise<SearchResultsPayload>;
  catalogQuickAdd?: CatalogProductCardQuickAdd | null;
  /** When header chrome search is on, omit the duplicate in-page form (Jakob). */
  hideForm?: boolean;
};

const FALLBACK_SECTION_LABEL: Record<AppLocale, string> = {
  en: "Search",
  pt: "Busca",
  es: "Búsqueda",
};

function introHasContent(value: unknown): boolean {
  if (value == null) return false;
  if (typeof value !== "object") return false;
  const doc = (value as { document?: { children?: unknown[] } }).document;
  return Array.isArray(doc?.children) && doc.children.length > 0;
}

async function SearchResultsBody({
  results,
  query,
  locale,
  emptyHint,
  noResults,
  catalogQuickAdd,
}: {
  results?: SearchResultsPayload | Promise<SearchResultsPayload>;
  query: string;
  locale: AppLocale;
  emptyHint?: string;
  noResults?: string;
  catalogQuickAdd?: CatalogProductCardQuickAdd | null;
}) {
  const payload: SearchResultsPayload = results ? await results : { hits: [] };
  const trimmed = query.trim();
  return (
    <>
      {/*
        Tracker sits here (resolved payload) as a direct client child of the async slot.
        Keep it outside any nested client tree so hydration reliably runs useEffect.
      */}
      {trimmed && !payload.error ? (
        <SearchResultsTracker query={trimmed} resultsCount={payload.hits.length} />
      ) : null}
      <SearchResults
        query={query}
        hits={payload.hits}
        error={payload.error}
        locale={locale}
        emptyHint={emptyHint}
        noResults={noResults}
        quickAdd={catalogQuickAdd}
        recovery={payload.recovery}
      />
    </>
  );
}

export function SearchSectionBlock({
  record,
  locale,
  contentLinkGroup = false,
  formAction,
  query,
  results,
  catalogQuickAdd = null,
  hideForm = false,
}: SearchSectionBlockProps) {
  const fields = record as Record<string, unknown>;
  const hasTextHeader = readCdaBool(fields, "hasTextHeader", "has_text_header");
  const rawHeader = hasTextHeader ? textHeaderFromRecord(fields) : { title: "", description: "" };
  const header = {
    ...rawHeader,
    description: resolveProductSearchCopy(locale, rawHeader.description ?? ""),
  };
  const intro = record.intro as CdaStructuredTextValue | null | undefined;
  const introLeadOverride = resolveSearchIntroLead(locale, intro?.value);
  const hasIntro = !introLeadOverride && introHasContent(intro?.value);
  const placeholder = resolveProductSearchCopy(
    locale,
    readCdaString(fields, "placeholder", "placeholder"),
  );
  const submitLabel = readCdaString(fields, "submitLabel", "submit_label");
  const rawEmptyHint = readCdaString(fields, "emptyHint", "empty_hint");
  const emptyHint = isLegacyEditorialSearchCopy(rawEmptyHint)
    ? `${PRODUCT_SEARCH_LEAD[locale]}.`
    : rawEmptyHint || `${PRODUCT_SEARCH_LEAD[locale]}.`;
  const noResults = readCdaString(fields, "noResults", "no_results");
  const headingId = `search-${record.id}`;

  return (
    <section
      {...cmsBlockAttrs(record)}
      data-datocms-content-link-boundary=""
      className="not-prose my-12 w-full"
      id={header.sectionId}
      {...sectionLandmarkProps(header, headingId, FALLBACK_SECTION_LABEL[locale])}
    >
      <Container size="lg" padded={false} name="SearchSection" className="flex flex-col gap-8">
        {hasTextHeader ? (
          <SectionTextHeader
            header={header}
            headingId={headingId}
            align="left"
            headingClassName="type-heading"
            descriptionClassName="type-lead mt-2"
          />
        ) : null}
        {introLeadOverride ? (
          <p className="type-lead max-w-prose text-muted-foreground">{introLeadOverride}</p>
        ) : hasIntro ? (
          <div className="max-w-prose">
            <StructuredTextRenderer data={intro} contentLinkGroup={contentLinkGroup} locale={locale} />
          </div>
        ) : null}
        {/* When chrome already has header search, keep the in-page form only below `lg`
            (mobile drawer-only search left the results page without an input). */}
        {hideForm ? (
          <div className="lg:hidden">
            <SearchForm
              action={formAction}
              query={query}
              locale={locale}
              placeholder={placeholder}
              submitLabel={submitLabel || undefined}
            />
          </div>
        ) : (
          <SearchForm
            action={formAction}
            query={query}
            locale={locale}
            placeholder={placeholder}
            submitLabel={submitLabel || undefined}
          />
        )}
        <Suspense fallback={<SearchSkeleton />}>
          <SearchResultsBody
            results={results}
            query={query}
            locale={locale}
            emptyHint={emptyHint || undefined}
            noResults={noResults || undefined}
            catalogQuickAdd={catalogQuickAdd}
          />
        </Suspense>
      </Container>
    </section>
  );
}