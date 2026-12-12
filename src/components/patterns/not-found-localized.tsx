"use client";

import { Button } from "@/components/atoms/button";
import { notFoundCopy, notFoundLocaleFromPath } from "@/lib/i18n/not-found-copy";
import Link from "next/link";
import { usePathname } from "next/navigation";

type NotFoundLocalizedProps = {
  /** Blog index path for the default CMS locale (image/chrome fetch); overridden by path locale for home. */
  blogPathFallback: string;
};

export function NotFoundLocalized({ blogPathFallback }: NotFoundLocalizedProps) {
  const locale = notFoundLocaleFromPath(usePathname());
  const copy = notFoundCopy(locale);
  const blogPath = blogPathFallback.replace(/^\/[a-z]{2}(?=\/|$)/, `/${locale}`);

  return (
    <>
      <div className="space-y-4">
        <h1 className="text-balance font-sans text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {copy.title}
        </h1>
        <p className="text-pretty text-base text-muted-foreground md:text-lg">{copy.description}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
        <Button asChild variant="primary">
          <Link href={`/${locale}`}>{copy.home}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={blogPath}>{copy.blog}</Link>
        </Button>
      </div>
    </>
  );
}