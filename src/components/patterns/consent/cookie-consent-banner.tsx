"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/atoms/button";
import { Container } from "@/components/atoms/container";
import type { ConsentState } from "@/lib/consent/consent-cookie";
import type { ConsentCopy } from "@/lib/i18n/consent-copy";
import type { ShopifyPrivacyConfig } from "@/lib/shopify/customer-privacy-config";
import { setConsent, takeBannerFocusRequest, useConsent } from "./consent-store";
import { syncShopifyConsent } from "./shopify-customer-privacy";

type CookieConsentBannerProps = {
  /** Resolved on the server (CMS `ui_string` over the built-in copy). */
  copy: ConsentCopy;
  privacyPolicyUrl: string | null;
  shopifyPrivacy: ShopifyPrivacyConfig | null;
};

/**
 * Non-modal region pinned to the bottom: the page stays usable, so there is no focus trap.
 * Accept is visually primary (Von Restorff); Reject stays outline (Hick: asymmetric hierarchy).
 * Keeps `scroll-padding-bottom` in sync so focused elements are not hidden underneath it.
 * Mobile: short one-line copy + side-by-side actions (~≤100px). Sticky buy bar sits above via
 * `--site-cookie-banner-height` at a lower z-index so CTAs are not covered.
 */
export function CookieConsentBanner({ copy, privacyPolicyUrl, shopifyPrivacy }: CookieConsentBannerProps) {
  const consent = useConsent();
  const titleId = useId();
  const descriptionId = useId();
  const essentialNoteId = useId();
  const regionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const visible = consent === null;

  useEffect(() => {
    if (!visible) return;
    if (takeBannerFocusRequest()) headingRef.current?.focus();
    const region = regionRef.current;
    const root = document.documentElement;
    if (!region) return;
    const sync = () => {
      const height = `${region.offsetHeight}px`;
      root.style.scrollPaddingBottom = height;
      root.style.setProperty("--site-cookie-banner-height", height);
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(region);
    return () => {
      observer.disconnect();
      root.style.scrollPaddingBottom = "";
      root.style.setProperty("--site-cookie-banner-height", "0px");
    };
  }, [visible]);

  if (!visible) return null;

  function choose(state: ConsentState) {
    const hadFocus = regionRef.current?.contains(document.activeElement) ?? false;
    setConsent(state);
    if (shopifyPrivacy) void syncShopifyConsent(shopifyPrivacy, state);
    if (hadFocus) document.getElementById("main-content")?.focus({ preventScroll: true });
  }

  return (
    <section
      ref={regionRef}
      aria-labelledby={titleId}
      aria-describedby={`${descriptionId} ${essentialNoteId}`}
      data-ui-section="CookieConsentBanner"
      data-cookie-consent=""
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background shadow-lg"
    >
      <Container
        size="lg"
        name="CookieConsentBanner"
        className="flex flex-row flex-nowrap items-center gap-2 py-2 md:flex-wrap md:gap-4 md:py-3 md:justify-between"
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <h2
            ref={headingRef}
            id={titleId}
            tabIndex={-1}
            className="text-xs font-semibold text-foreground outline-none md:text-sm"
          >
            {copy.title}
          </h2>
          <p id={descriptionId} className="text-xs text-muted-foreground md:text-sm">
            <span className="line-clamp-1 md:hidden">{copy.descriptionShort}</span>
            <span className="hidden md:inline">{copy.description}</span>
            {privacyPolicyUrl ? (
              <>
                {" "}
                <a
                  href={privacyPolicyUrl}
                  className="max-md:touch-target-text font-medium text-foreground underline underline-offset-2 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {copy.privacyPolicy}
                </a>
              </>
            ) : null}
          </p>
          <p
            id={essentialNoteId}
            className="hidden text-[0.65rem] leading-snug text-muted-foreground md:block md:text-xs"
          >
            {copy.essentialNote}
          </p>
        </div>
        <div className="flex shrink-0 flex-row gap-2">
          <Button variant="outline" className="min-h-11 px-3 text-xs md:text-sm" onClick={() => choose("denied")}>
            {copy.rejectNonEssential}
          </Button>
          <Button variant="primary" className="min-h-11 px-3 text-xs md:text-sm" onClick={() => choose("granted")}>
            {copy.acceptAll}
          </Button>
        </div>
      </Container>
    </section>
  );
}
