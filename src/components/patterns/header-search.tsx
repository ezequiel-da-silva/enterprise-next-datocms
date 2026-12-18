"use client";

import { HeaderSearchForm } from "@/components/patterns/header-search-form";
import {
  HeaderSearchPanelBody,
  type HeaderSearchPanelState,
} from "@/components/patterns/header-search-listbox";
import type { AppLocale } from "@/constants/i18n";
import { trackSearchPanelSelect } from "@/lib/analytics/search-events";
import type { SearchResultsPayload } from "@/lib/datocms/search-hit";
import { buildSearchPanelOptions, moveActiveIndex } from "@/lib/datocms/search-panel-options";
import { isSearchResultsPath, normalizeSearchQuery } from "@/lib/datocms/search-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
  /**
   * `header` (default): lg+ chrome field with scrim and width expansion.
   * `drawer`: mobile menu field — in-flow panel, no scrim, no global shortcut.
   */
  variant?: "header" | "drawer";
};

function syncSearchScrimTop() {
  const chrome = document.querySelector(".site-chrome");
  const bottom = chrome?.getBoundingClientRect().bottom;
  const px = bottom != null && bottom > 0 ? `${Math.round(bottom)}px` : "4rem";
  document.documentElement.style.setProperty(SCRIM_TOP_VAR, px);
}

/**
 * Desktop chrome search (lg+): WAI-ARIA combobox (`role="combobox"` + `listbox`) with live preview.
 * Keyboard: ⌘K / Ctrl K still focuses the input (no visual kbd badge); ArrowUp/Down move the
 * active option (`aria-activedescendant`), Enter opens it, Escape closes, Tab closes without
 * trapping focus. On the search results route, preview/scrim stay closed — header only edits
 * `q` + submit. Mobile uses the drawer `HeaderSearchForm` (`searchBlock`) instead.
 */
export function HeaderSearch({
  action,
  locale,
  query,
  placeholder,
  submitLabel,
  variant = "header",
}: HeaderSearchProps) {
  const drawer = variant === "drawer";
  const listboxId = useId();
  const inputId = useId();
  const router = useRouter();
  const pathname = usePathname() ?? `/${locale}`;
  const searchParams = useSearchParams();
  const onSearchPage = isSearchResultsPath(pathname, action);
  // Layout cannot pass searchParams; on `/pesquisar` keep `?q=` visible for refine.
  const urlQuery = onSearchPage ? normalizeSearchQuery(searchParams.get("q")) : "";
  const propQuery = normalizeSearchQuery(query) || urlQuery;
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
    if (drawer) return;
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
  }, [showPanel, drawer]);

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
    if (drawer) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (!(e.key === "k" || e.key === "K")) return;
      if (!(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      focusInput();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [focusInput, drawer]);

  const normalizedLive = normalizeSearchQuery(liveQuery);
  /** Results preview needs 2+ chars; an empty query loads the idle (popular products) payload. */
  const previewReady = showPanel && normalizedLive.length >= 2;
  const fetchReady = showPanel && (normalizedLive.length === 0 || normalizedLive.length >= 2);

  useEffect(() => {
    if (!fetchReady) return;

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
      cached || q === "" ? 0 : DEBOUNCE_MS,
    );

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [fetchReady, normalizedLive, locale]);

  let panelState: HeaderSearchPanelState = "ready";
  if (normalizedLive.length === 0) {
    // Idle: popular products once loaded; the plain hint while loading or if the request failed.
    panelState = settled?.q === "" && failedQuery !== "" ? "idle" : "hint";
  } else if (normalizedLive.length < 2) panelState = "hint";
  else if (failedQuery === normalizedLive) panelState = "error";
  else if (settled?.q !== normalizedLive) panelState = "loading";

  const payload =
    panelState === "ready" || panelState === "idle" ? settled?.payload : undefined;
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
        trackSearchPanelSelect(option);
        close();
        router.push(option.href);
        return;
      }
      case "Escape":
        if (!showPanel) return; // popup already closed: native clear / drawer Escape proceed
        // First Escape only dismisses the suggestions: keep the text (type="search" would clear
        // it natively, which reopens the idle panel) and, in the drawer, keep the drawer open.
        event.preventDefault();
        if (drawer) event.stopPropagation();
        close();
        return;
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
    showPanel && !drawer && typeof document !== "undefined"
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
      className={
        drawer
          ? "relative w-full min-w-0"
          : "relative w-full min-w-[8rem] max-w-[12rem] transition-[max-width] duration-300 ease-in-out focus-within:max-w-[18rem] motion-reduce:transition-none xl:max-w-[15rem] xl:focus-within:max-w-[20rem]"
      }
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
          data-ui-section={drawer ? "MobileMenuSearch" : "GlobalHeaderSearch"}
          className={
            drawer
              ? "mt-3 max-h-[60dvh] w-full overflow-x-hidden overflow-y-auto rounded-md border border-border bg-background px-3 py-3"
              : "absolute left-0 right-auto top-full z-50 mt-2 max-h-[min(70vh,28rem)] w-full overflow-x-hidden overflow-y-auto rounded-md border border-border bg-background px-3 py-3 shadow-lg"
          }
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
            onSelectOption={trackSearchPanelSelect}
          />
        </div>
      ) : null}
    </div>
  );
}
