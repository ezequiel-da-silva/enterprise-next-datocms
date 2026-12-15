"use client";

import { Button } from "@/components/atoms/button";
import { Container } from "@/components/atoms/container";
import { errorCopy, errorLocaleFromPath } from "@/lib/i18n/error-copy";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function Error({ error, reset }: ErrorProps) {
  const locale = errorLocaleFromPath(usePathname());
  const copy = errorCopy(locale);
  const headingRef = useRef<HTMLHeadingElement>(null);

  /* Moves focus off whatever was clicked so screen readers announce the error; next Tab reaches the retry button. */
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <Container
      size="xs"
      name="LocaleRouteError"
      className="flex min-h-[50vh] flex-col items-center justify-center py-16 text-center"
    >
      <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold text-foreground outline-none">
        {copy.title}
      </h1>
      <p className="mt-3 text-muted-foreground">{copy.description}</p>
      {error.digest ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {copy.reference}: <code className="font-mono select-all">{error.digest}</code>
        </p>
      ) : null}
      {process.env.NODE_ENV === "development" && error.message ? (
        <pre className="mt-4 w-full overflow-auto rounded-md bg-muted p-3 text-left text-xs text-muted-foreground">
          {error.message}
        </pre>
      ) : null}
      <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
        <Button type="button" variant="primary" className="min-h-[44px]" onClick={reset}>
          {copy.retry}
        </Button>
        <Button asChild variant="outline" className="min-h-[44px]">
          <Link href={`/${locale}`}>{copy.home}</Link>
        </Button>
      </div>
    </Container>
  );
}
