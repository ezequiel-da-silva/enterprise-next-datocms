"use client";

import { HeaderSearchForm } from "@/components/patterns/header-search-form";
import {
  HeaderSearchPanelBody,
  type HeaderSearchPanelState,
} from "@/components/patterns/header-search-listbox";
import type { AppLocale } from "@/constants/i18n";
import type { SearchResultsPayload } from "@/lib/datocms/search-hit";
import { buildSearchPanelOptions, moveActiveIndex } from "@/lib/datocms/search-panel-options";
import { isSearchResultsPath, normalizeSearchQuery } from "@/lib/datocms/search-query";
import { usePathname, useRouter } from "next/navigation";
import type { FocusEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

const SCRIM_TOP_VAR = "--site-search-scrim-top";
const DEBOUNCE_MS = 250;

/** In-memory preview cache (per tab): same locale+query within 15s skips the network. */
const CACHE_TTL_MS = 15_000;
const CACHE_MAX_ENTRIES = 50;
const previewCache = new Map<string, { at: number; payload: SearchResultsPayload }>();

function cacheKey(locale: AppLocale, q: string): string {
  return `${locale}|${q.toLowerCase()}`;
}

function readPreviewCache(key: string): SearchResultsPayload | null {
  const entry = previewCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.at > CACHE_TTL_MS) {
    previewCache.delete(key);
    return null;
  }
  return entry.payload;
}

function writePreviewCache(key: string, payload: SearchResultsPayload) {
  previewCache.delete(key);
  previewCache.set(key, { at: Date.now(), payload });
  while (previewCache.size > CACHE_MAX_ENTRIES) {
    const oldest = previewCache.keys().next().value;
    if (oldest === undefined) break;
    previewCache.delete(oldest);
  }
}

type SettledPreview = {
  q: string;
  payload: SearchResultsPayload;
};

type HeaderSearchProps = {
  action: string;
  locale: AppLocale;
  query?: string;
  placeholder?: string | null;
  submitLabel?: string | null;
};

function syncSearchScrimTop() {
  const chrome = document.querySelector(".site-chrome");
  const bottom = chrome?.getBoundingClientRect().bottom;
  const px = bottom != null && bottom > 0 ? `${Math.round(bottom)}px` : "4rem";
  document.documentElement.style.setProperty(SCRIM_TOP_VAR, px);
}

/**
 * Desktop chrome search (lg+): WAI-ARIA combobox (`role="combobox"` + `listbox`) with live preview.
 * Keyboard: ⌘K / Ctrl K focuses the input; ArrowUp/Down move the active option
 * (`aria-activedescendant`), Enter opens it, Escape closes, Tab closes without trapping focus.
 * On the search results route, preview/scrim stay closed — header only edits `q` + submit.
 * Mobile uses the drawer `HeaderSearchForm` (`searchBlock`) instead.
 */
export function HeaderSearch({ action, locale, query, placeholder, submitLabel }: HeaderSearchProps) {
  const listboxId = useId();
  const inputId = useId();
  const router = useRouter();
  const pathname = usePathname() ?? `/${locale}`;
  const onSearchPage = isSearchResultsPath(pathname, action);
  const propQuery = query?.trim() ?? "";
  const [open, setOpen] = useState(false);
  const [liveQuery, setLiveQuery] = useState(propQuery);
  const [syncedPropQuery, setSyncedPropQuery] = useState(propQuery);
  const [settled, setSettled] = useState<SettledPreview | null>(null);
  const [failedQuery, setFailedQuery] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Sync input when the URL `q` changes (navigation) without an effect — React “adjust state while rendering”.
  if (propQuery !== syncedPropQuery) {
    setSyncedPropQuery(propQuery);
    setLiveQuery(propQuery);
  }

  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);

  const focusInput = useCallback(() => {
    if (!onSearchPage) setOpen(true);
    requestAnimationFrame(() => {
      rootRef.current?.querySelector<HTMLInputElement>(`#${CSS.escape(inputId)}`)?.focus();
    });
  }, [inputId, onSearchPage]);

  const showPanel = open && !onSearchPage;

  useEffect(() => {
    if (!showPanel) {
      document.documentElement.style.removeProperty(SCRIM_TOP_VAR);
      return;
    }
    syncSearchScrimTop();
    const chrome = document.querySelector(".site-chrome");
    const observer =
      chrome instanceof Element ? new ResizeObserver(() => syncSearchScrimTop()) : null;
    if (chrome instanceof Element) observer?.observe(chrome);
    window.addEventListener("resize", syncSearchScrimTop);
    window.addEventListener("scroll", syncSearchScrimTop, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", syncSearchScrimTop);
      window.removeEventListener("scroll", syncSearchScrimTop);
      document.documentElement.style.removeProperty(SCRIM_TOP_VAR);
    };
  }, [showPanel]);

  useEffect(() => {
    if (!showPanel) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      close();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [showPanel, close]);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (!(e.key === "k" || e.key === "K")) return;
      if (!(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      focusInput();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [focusInput]);

  const normalizedLive = normalizeSearchQuery(liveQuery);
  const previewReady = showPanel && normalizedLive.length >= 2;

  useEffect(() => {
    if (!previewReady) return;

    const q = normalizedLive;
    const key = cacheKey(locale, q);
    const controller = new AbortController();
    const cached = readPreviewCache(key);

    const timer = window.setTimeout(
      () => {
        if (cached) {
          setFailedQuery(null);
          setSettled({ q, payload: cached });
          return;
        }
        const params = new URLSearchParams({ locale, q });
        void fetch(`/api/search?${params.toString()}`, { signal: controller.signal })
          .then(async (res) => {
            if (!res.ok) throw new Error("search failed");
            return (await res.json()) as SearchResultsPayload;
          })
          .then((payload) => {
            if (payload.error) {
              setFailedQuery(q);
              return;
            }
            writePreviewCache(key, payload);
            setFailedQuery(null);
            setSettled({ q, payload });
          })
          .catch((error: unknown) => {
            if (error instanceof DOMException && error.name === "AbortError") return;
            setFailedQuery(q);
          });
      },
      cached ? 0 : DEBOUNCE_MS,
    );

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [previewReady, normalizedLive, locale]);

  let panelState: HeaderSearchPanelState = "ready";
  if (normalizedLive.length < 2) panelState = "hint";
  else if (failedQuery === normalizedLive) panelState = "error";
  else if (settled?.q !== normalizedLive) panelState = "loading";

  const payload = panelState === "ready" ? settled?.payload : undefined;
  const hits = payload?.hits ?? [];

  const seeAllHref = previewReady
    ? `${action}${action.includes("?") ? "&" : "?"}q=${encodeURIComponent(normalizedLive)}`
    : action;

  const options = payload
    ? buildSearchPanelOptions({ hits, recovery: payload.recovery, seeAllHref })
    : [];
  const popupOpen = showPanel && options.length > 0;
  const safeActiveIndex = popupOpen && activeIndex < options.length ? activeIndex : -1;
  const optionIdPrefix = `${listboxId}-opt`;
  const activeDescendantId = safeActiveIndex >= 0 ? `${optionIdPrefix}-${safeActiveIndex}` : undefined;

  useEffect(() => {
    if (!activeDescendantId) return;
    document.getElementById(activeDescendantId)?.scrollIntoView({ block: "nearest" });
  }, [activeDescendantId]);

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        if (onSearchPage) return;
        if (!showPanel) {
          setOpen(true);
          return;
        }
        if (options.length === 0) return;
        event.preventDefault();
        setActiveIndex(moveActiveIndex(safeActiveIndex, event.key === "ArrowDown" ? 1 : -1, options.length));
        return;
      }
      case "Enter": {
        const option = safeActiveIndex >= 0 ? options[safeActiveIndex] : undefined;
        if (!option) return; // regular form submit → results page
        event.preventDefault();
        close();
        router.push(option.href);
        return;
      }
      case "Tab":
        // Close without preventDefault: focus must move naturally (no focus trap).
        close();
        return;
      default:
    }
  }

  function handleRootBlur(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && !event.currentTarget.contains(next)) close();
  }

  const scrim =
    showPanel && typeof document !== "undefined"
      ? createPortal(
          <div
            aria-hidden
            data-ui-section="GlobalHeaderSearchScrim"
            className="fixed inset-x-0 bottom-0 z-40 bg-black/20"
            style={{ top: `var(${SCRIM_TOP_VAR}, 4rem)` }}
            onClick={close}
          />,
          document.body,
        )
      : null;

  return (
    <div
      ref={rootRef}
      className="relative w-full min-w-[8rem] max-w-[12rem] transition-[max-width] duration-200 ease-out focus-within:max-w-[18rem] motion-reduce:transition-none xl:max-w-[15rem] xl:focus-within:max-w-[20rem]"
      onFocusCapture={(event) => {
        if (!onSearchPage && event.target instanceof HTMLInputElement) setOpen(true);
      }}
      onBlur={handleRootBlur}
    >
      <HeaderSearchForm
        action={action}
        locale={locale}
        placeholder={placeholder}
        submitLabel={submitLabel}
        value={liveQuery}
        onQueryChange={(value) => {
          setLiveQuery(value);
          setActiveIndex(-1);
          if (!onSearchPage) setOpen(true);
        }}
        onClear={() => {
          setLiveQuery("");
          setActiveIndex(-1);
          if (!onSearchPage) setOpen(true);
        }}
        onSubmit={close}
        inputId={inputId}
        combobox={!onSearchPage}
        expanded={popupOpen}
        controlsId={listboxId}
        activeDescendantId={activeDescendantId}
        onInputKeyDown={handleInputKeyDown}
      />

      {scrim}

      {showPanel ? (
        <div
          ref={panelRef}
          data-ui-section="GlobalHeaderSearch"
          className="absolute top-full right-0 z-50 mt-2 max-h-[min(70vh,28rem)] w-[min(100vw-2rem,28rem)] overflow-y-auto rounded-md border border-border bg-background px-3 py-3 shadow-lg xl:w-[min(100vw-2rem,32rem)]"
        >
          <HeaderSearchPanelBody
            locale={locale}
            state={panelState}
            query={normalizedLive}
            listboxId={listboxId}
            optionIdPrefix={optionIdPrefix}
            options={options}
            activeIndex={safeActiveIndex}
            hasHits={hits.length > 0}
            onActivate={setActiveIndex}
            onNavigate={close}
          />
        </div>
      ) : null}
    </div>
  );
}
