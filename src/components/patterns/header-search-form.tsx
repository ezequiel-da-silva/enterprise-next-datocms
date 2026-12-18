"use client";

import type { AppLocale } from "@/constants/i18n";
import { cn } from "@/lib/cn";
import { resolveProductSearchCopy } from "@/lib/datocms/search-copy";
import { normalizeSearchQuery } from "@/lib/datocms/search-query";
import type { ChangeEvent, FormEvent, KeyboardEvent, MouseEvent } from "react";

const FALLBACK_SUBMIT: Record<AppLocale, string> = {
  en: "Search",
  pt: "Buscar",
  es: "Buscar",
};

const FALLBACK_LABEL: Record<AppLocale, string> = {
  en: "Search term",
  pt: "Termo de busca",
  es: "Término de búsqueda",
};

const FALLBACK_CLEAR: Record<AppLocale, string> = {
  en: "Clear search",
  pt: "Limpar busca",
  es: "Borrar búsqueda",
};

type HeaderSearchFormProps = {
  action: string;
  locale: AppLocale;
  query?: string;
  placeholder?: string | null;
  submitLabel?: string | null;
  /** `block` empilha em largura total: cabe na largura do drawer móvel. */
  variant?: "inline" | "block";
  /** Único por instância — no drawer coexiste com a versão do header. */
  inputId?: string;
  /** Live preview: controlled value + change handler. */
  value?: string;
  onQueryChange?: (value: string) => void;
  /** Clear controlled value while keeping focus (explicit X control). */
  onClear?: () => void;
  /** Close preview before navigation (Enter / lupa submit). */
  onSubmit?: () => void;
  /** Enables the WAI-ARIA combobox semantics on the input (desktop live preview). */
  combobox?: boolean;
  /** Combobox: the listbox popup is displayed (`aria-expanded`). */
  expanded?: boolean;
  /** Combobox: id of the listbox (`aria-controls`), only applied while expanded. */
  controlsId?: string;
  /** Combobox: id of the active option (`aria-activedescendant`). */
  activeDescendantId?: string;
  /** Combobox keyboard handling (ArrowUp/Down, Enter, Escape, Tab). */
  onInputKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
};

/**
 * Busca do chrome: input + lupa como submit (Parkinson — sem botão “Search” duplicado
 * face ao ícone do header). Enter/`enterKeyHint=search` também submetem.
 */
export function HeaderSearchForm({
  action,
  locale,
  query = "",
  placeholder,
  submitLabel,
  variant = "inline",
  inputId = "header-search-query",
  value,
  onQueryChange,
  onClear,
  onSubmit,
  combobox = false,
  expanded = false,
  controlsId,
  activeDescendantId,
  onInputKeyDown,
}: HeaderSearchFormProps) {
  const block = variant === "block";
  const submit = submitLabel?.trim() || FALLBACK_SUBMIT[locale];
  const controlled = typeof onQueryChange === "function";
  const currentValue = controlled ? (value ?? "") : query;
  const showClear = Boolean(controlled && onClear && currentValue.length > 0);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onQueryChange?.(event.target.value);
  }

  function handleClear(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    onClear?.();
    requestAnimationFrame(() => {
      document.getElementById(inputId)?.focus();
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const input = form.elements.namedItem("q");
    const raw =
      input instanceof HTMLInputElement
        ? input.value
        : controlled
          ? currentValue
          : "";
    const normalized = normalizeSearchQuery(raw);
    if (normalized.length === 0) {
      event.preventDefault();
      if (input instanceof HTMLInputElement) input.focus();
      else document.getElementById(inputId)?.focus();
      return;
    }
    if (input instanceof HTMLInputElement && input.value !== normalized) {
      input.value = normalized;
    }
    onSubmit?.();
  }

  return (
    <form
      action={action}
      method="get"
      role="search"
      aria-label={submit}
      className={cn("relative z-10 flex w-full", block ? "flex-col items-stretch" : "items-center")}
      onSubmit={handleSubmit}
    >
      <label className="sr-only" htmlFor={inputId}>
        {FALLBACK_LABEL[locale]}
      </label>
      <div className="relative min-w-0 w-full flex-1">
        <button
          type="submit"
          className="touch-target absolute left-1 top-1/2 z-10 -translate-y-1/2 cursor-pointer rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-label={submit}
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>
        <input
          id={inputId}
          name="q"
          type="search"
          {...(controlled
            ? { value: value ?? "", onChange: handleChange }
            : { defaultValue: query })}
          placeholder={resolveProductSearchCopy(locale, placeholder)}
          autoComplete="off"
          enterKeyHint="search"
          {...(combobox
            ? {
                role: "combobox" as const,
                "aria-autocomplete": "list" as const,
                "aria-haspopup": "listbox" as const,
                "aria-expanded": expanded,
                "aria-controls": expanded && controlsId ? controlsId : undefined,
                "aria-activedescendant": expanded ? activeDescendantId : undefined,
                onKeyDown: onInputKeyDown,
              }
            : {})}
          className={cn(
            "w-full min-w-0 rounded-full border border-border bg-background py-2 pl-12 text-sm text-foreground shadow-sm transition-[border-color,box-shadow,background-color] duration-200 ease-out placeholder:truncate placeholder:text-muted-foreground hover:border-foreground/25 focus-visible:border-ring/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [&::-webkit-search-cancel-button]:hidden",
            showClear ? "pr-11" : "pr-4",
            "min-h-12",
          )}
        />
        {showClear ? (
          <button
            type="button"
            className="touch-target absolute right-1 top-1/2 z-10 -translate-y-1/2 cursor-pointer rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            aria-label={FALLBACK_CLEAR[locale]}
            onClick={handleClear}
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        ) : null}
      </div>
    </form>
  );
}
