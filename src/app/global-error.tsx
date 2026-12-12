"use client";

import { brandChromeColors } from "@/config/theme.config";
import { errorCopy, errorLocaleFromPath } from "@/lib/i18n/error-copy";
import { schemaLanguage } from "@/lib/seo/locale-tags";
import { usePathname } from "next/navigation";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/**
 * Fallback de documento completo (layout/root). Rotas `error.tsx` não incluem `<html>`.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  const locale = errorLocaleFromPath(usePathname());
  const copy = errorCopy(locale);
  return (
    <html lang={schemaLanguage(locale)}>
      <head>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{copy.title}</title>
      </head>
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, sans-serif",
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          padding: "1.5rem",
          background: brandChromeColors.darkBackground,
          color: brandChromeColors.darkForeground,
        }}
      >
        <div style={{ maxWidth: "28rem", textAlign: "center" }}>
          <h1 style={{ fontSize: "1.5rem", margin: 0 }}>{copy.title}</h1>
          <p style={{ marginTop: "0.75rem", opacity: 0.8 }}>{copy.description}</p>
          {error.digest ? (
            <p style={{ marginTop: "0.5rem", fontSize: "0.75rem", opacity: 0.8 }}>
              {copy.reference}: <code style={{ userSelect: "all" }}>{error.digest}</code>
            </p>
          ) : null}
          {process.env.NODE_ENV === "development" && error.message ? (
            <pre
              style={{
                marginTop: "1rem",
                padding: "0.75rem",
                textAlign: "left",
                fontSize: "0.75rem",
                overflow: "auto",
                background: brandChromeColors.darkMuted,
                borderRadius: "0.375rem",
              }}
            >
              {error.message}
            </pre>
          ) : null}
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.5rem",
              padding: "0.625rem 1rem",
              borderRadius: "0.375rem",
              border: "none",
              background: brandChromeColors.darkPrimary,
              color: brandChromeColors.darkPrimaryForeground,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {copy.retry}
          </button>
        </div>
      </body>
    </html>
  );
}
