"use client";

import { trackSearch } from "@/lib/analytics/ecommerce";
import { useEffect } from "react";

type SearchResultsTrackerProps = {
  query: string;
  resultsCount: number;
};

/** Fires GA4 `search` once per term on the results page (count 0 = zero-result signal). */
export function SearchResultsTracker({ query, resultsCount }: SearchResultsTrackerProps) {
  useEffect(() => {
    trackSearch({ search_term: query, results_count: resultsCount });
    // One event per term: a re-render with the same query must not refire.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  /* Hydration probe — also lets E2E wait until the client island is mounted. */
  return <span data-ga-search-tracker={`${query.trim()}:${resultsCount}`} hidden />;
}