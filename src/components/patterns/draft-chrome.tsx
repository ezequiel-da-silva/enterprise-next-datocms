"use client";

import { DatoContentLinkBridge } from "@/components/patterns/dato-content-link-bridge";
import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Draft banner without `draftMode()` in the layout tree — keeps public routes cacheable.
 * Preview cookie is detected via a tiny same-origin status endpoint.
 */
export function DraftChrome() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/draft/status", { credentials: "same-origin", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        if (cancelled) return;
        if (data && typeof data === "object" && "enabled" in data && (data as { enabled: unknown }).enabled === true) {
          setActive(true);
        }
      })
      .catch(() => {
        /* ignore */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!active) return null;

  /* Exceção de paleta: faixa âmbar = aviso de preview do editor, fora do design system da loja. */
  return (
    <div className="border-b border-amber-600/40 bg-amber-950/90 px-4 py-2 text-center text-sm text-amber-50 backdrop-blur">
      <span className="font-medium">Draft Mode ativo</span>
      {" · "}
      <Link className="underline underline-offset-2 hover:text-white" href="/api/disable-draft?redirect=/">
        Sair do preview
      </Link>
    </div>
  );
}

/** Montado no fim do body para não marcar segmentos streamed antes da hidratação. */
export function DraftContentLink() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/draft/status", { credentials: "same-origin", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        if (cancelled) return;
        if (data && typeof data === "object" && "enabled" in data && (data as { enabled: unknown }).enabled === true) {
          setActive(true);
        }
      })
      .catch(() => {
        /* ignore */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return active ? <DatoContentLinkBridge /> : null;
}
