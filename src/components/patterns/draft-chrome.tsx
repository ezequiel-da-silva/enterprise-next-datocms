import { DatoContentLinkBridge } from "@/components/patterns/dato-content-link-bridge";
import { draftMode } from "next/headers";
import Link from "next/link";

export async function DraftChrome() {
  const draft = await draftMode();
  if (!draft.isEnabled) {
    return null;
  }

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
export async function DraftContentLink() {
  const draft = await draftMode();
  return draft.isEnabled ? <DatoContentLinkBridge /> : null;
}
