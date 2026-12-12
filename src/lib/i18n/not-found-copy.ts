import { appLocaleFromParam, DEFAULT_APP_LOCALE, type AppLocale } from "@/constants/i18n";

export type NotFoundCopy = {
  title: string;
  description: string;
  home: string;
  blog: string;
};

export const NOT_FOUND_COPY: Record<AppLocale, NotFoundCopy> = {
  en: {
    title: "Page not found",
    description: "This content does not exist or has moved. This page should not be indexed.",
    home: "Back to home",
    blog: "Go to blog",
  },
  pt: {
    title: "Página não encontrada",
    description: "O conteúdo não existe ou foi movido. Esta página não deve ser indexada.",
    home: "Voltar ao início",
    blog: "Ir para o blog",
  },
  es: {
    title: "Página no encontrada",
    description: "El contenido no existe o se ha movido. Esta página no debe indexarse.",
    home: "Volver al inicio",
    blog: "Ir al blog",
  },
};

export function notFoundLocaleFromPath(pathname: string | null | undefined): AppLocale {
  const first = (pathname ?? "").split("/").filter(Boolean)[0] ?? "";
  return appLocaleFromParam(first) ?? DEFAULT_APP_LOCALE;
}

export function notFoundCopy(locale: AppLocale): NotFoundCopy {
  return NOT_FOUND_COPY[locale];
}
