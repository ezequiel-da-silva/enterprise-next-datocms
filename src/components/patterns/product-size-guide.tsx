"use client";

import type { SizeChartRow } from "@/lib/datocms/parse-size-chart";
import { useEffect, useState, useSyncExternalStore } from "react";

type ProductSizeGuideProps = {
  summary: string;
  lengthLabel: string;
  weightLabel: string;
  waistLabel: string;
  rows: SizeChartRow[];
};

const ANCHOR = "#product-size-guide";
const DESKTOP_QUERY = "(min-width: 1024px)";

/**
 * Card with a native disclosure. Closed below `lg` (keeps the mobile page short; the table stays
 * in the HTML), open on desktop where it sits beside the specs card. The "Size guide" pill in the
 * buy box (`#product-size-guide`) and a matching URL hash both open it.
 */
function subscribeDesktop(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function ProductSizeGuide({ summary, lengthLabel, weightLabel, waistLabel, rows }: ProductSizeGuideProps) {
  // `null` = follow the default (open on desktop / when the URL hash targets the guide).
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false,
  );
  const hashTargetsGuide = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash === ANCHOR,
    () => false,
  );
  const open = userOpen ?? (isDesktop || hashTargetsGuide);

  useEffect(() => {
    // Re-clicking the pill does not change the hash, so listen to the link itself.
    const openFromClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest(`a[href="${ANCHOR}"]`) : null;
      if (target) setUserOpen(true);
    };
    document.addEventListener("click", openFromClick);
    return () => document.removeEventListener("click", openFromClick);
  }, []);
  if (rows.length === 0) return null;

  return (
    <details
      id="product-size-guide"
      open={open}
      onToggle={(event) => setUserOpen(event.currentTarget.open)}
      className="group scroll-mt-24 rounded-2xl border border-border bg-card p-6"
    >
      <summary className="touch-target-text cursor-pointer list-none text-lg font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="text-muted-foreground group-open:rotate-90">
            ›
          </span>
          {summary}
        </span>
      </summary>
      <div className="mt-3 overflow-x-auto border-t border-border pt-3">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="text-muted-foreground">
              <th scope="col" className="py-2 pr-4 font-medium">
                {lengthLabel}
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                {weightLabel}
              </th>
              <th scope="col" className="py-2 font-medium">
                {waistLabel}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.length}-${row.waistWidthMm}`} className="border-t border-border">
                <th scope="row" className="py-2 pr-4 font-medium text-foreground">
                  {row.length}
                </th>
                <td className="py-2 pr-4 text-foreground">{row.riderWeightKg}</td>
                <td className="py-2 text-foreground">{row.waistWidthMm}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}