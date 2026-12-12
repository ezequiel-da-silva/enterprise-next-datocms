import { DatoResponsivePicture } from "@/components/patterns/dato-responsive-picture";
import { NotFoundLocalized } from "@/components/patterns/not-found-localized";
import { DEFAULT_APP_LOCALE } from "@/constants/i18n";
import { blogIndexPath, getBlogIndexPage } from "@/infra/datocms/get-blog-index-page";
import { getGlobalSettings, pickGlobalSetting } from "@/infra/datocms/get-global-settings";
import { INCLUDE_DRAFTS_PUBLIC } from "@/lib/datocms/include-drafts";
import { notFoundCopy } from "@/lib/i18n/not-found-copy";
import { getSiteName } from "@/lib/seo/site-config";
import type { Metadata } from "next";
import { cache } from "react";

/**
 * Root `not-found` must stay free of `headers()` / `draftMode()` — Next includes it in the
 * App Router tree and those APIs would force every public page into dynamic rendering.
 *
 * Robots: emit a single `noindex, nofollow` here (do not also set robots on
 * `buildUnavailableMetadata`) so the HTML does not stack a second `<meta name="robots">`.
 */
const getNotFoundCmsContext = cache(async () => {
  const locale = DEFAULT_APP_LOCALE;
  const isEnabled = INCLUDE_DRAFTS_PUBLIC;
  const [result, blogPage] = await Promise.all([
    getGlobalSettings(locale, isEnabled),
    getBlogIndexPage(locale, isEnabled),
  ]);
  return {
    locale,
    setting: pickGlobalSetting(result),
    blogPath: blogIndexPath(locale, blogPage),
  };
});

export async function generateMetadata(): Promise<Metadata> {
  const copy = notFoundCopy(DEFAULT_APP_LOCALE);
  return {
    title: `${copy.title} · ${getSiteName()}`,
    description: copy.description,
    robots: { index: false, follow: false },
  };
}

export default async function NotFound() {
  const { setting, blogPath } = await getNotFoundCmsContext();
  const image = setting?.image404;
  const mobile = image?.asset;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center gap-8 px-4 py-16 text-center md:py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">404</p>
      <NotFoundLocalized blogPathFallback={blogPath} />
      {mobile?.url ? (
        <figure className="w-full max-w-md overflow-hidden rounded-xl border border-border bg-muted/40 p-4 shadow-sm ring-1 ring-border/60">
          <DatoResponsivePicture
            mobile={mobile}
            desktop={image?.assetDesktop}
            className="mx-auto h-auto w-full max-w-full rounded-md object-contain"
            sizes="(max-width: 768px) 100vw, 448px"
          />
        </figure>
      ) : null}
    </div>
  );
}