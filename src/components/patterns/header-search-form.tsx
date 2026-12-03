"use client";

import type { AppLocale } from "@/constants/i18n";
import { cn } from "@/lib/cn";
import { useSyncExternalStore, type ChangeEvent, type KeyboardEvent, type MouseEvent } from "react";

const FALLBACK_PLACEHOLDER: Record<AppLocale, string> = {
  en: "Search products, pages or articles…",
  pt: "Buscar produtos, páginas ou artigos…",
  es: "Buscar productos, páginas o artículos…",
};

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
  /** Decorative ⌘K / Ctrl K badge inside the empty, unfocused field (xl+ only). */
  shortcutHint?: boolean;
};

const subscribeNoop = () => () => {};
function readShortcutLabel(): string {
  return /Mac|iPhone|iPad/i.test(navigator.platform) ? "⌘K" : "Ctrl K";
}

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
  shortcutHint = false,
}: HeaderSearchFormProps) {
  const block = variant === "block";
  // Server snapshot is "" → no hydration mismatch; the badge appears after mount.
  const shortcutLabel = useSyncExternalStore(subscribeNoop, readShortcutLabel, () => "");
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

  return (
    <form
      action={action}
      method="get"
      role="search"
      aria-label={submit}
      className={cn("relative z-10 flex w-full", block ? "flex-col items-stretch" : "items-center")}
      onSubmit={() => onSubmit?.()}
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
          placeholder={placeholder?.trim() || FALLBACK_PLACEHOLDER[locale]}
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
            "w-full min-w-0 rounded-full border border-border bg-background py-2 pl-12 text-sm text-foreground shadow-sm transition placeholder:truncate placeholder:text-muted-foreground hover:border-foreground/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-search-cancel-button]:hidden",
            showClear ? "pr-11" : shortcutHint ? "pr-4 xl:pr-20" : "pr-4",
            "peer min-h-12",
          )}
        />
        {shortcutHint && shortcutLabel ? (
          <kbd
            aria-hidden
            className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-[11px] font-medium text-muted-foreground transition-opacity xl:peer-placeholder-shown:block peer-focus:opacity-0"
          >
            {shortcutLabel}
          </kbd>
        ) : null}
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
