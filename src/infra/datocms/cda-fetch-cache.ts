import type { DatocmsRequestOptions } from "@/infra/datocms/client";

/** ISR padrão de 24h — o webhook `/api/revalidate` purga por tag imediatamente ao publicar. */
export const CDA_REVALIDATE_SECONDS = 86_400;
const DEV_REVALIDATE_SECONDS = 3_600;

export type CdaFetchCacheInput = {
  includeDrafts: boolean;
  tags: string[];
  /** ISR em produção (segundos). Em `next dev` publicado desce para `DEV_REVALIDATE_SECONDS` (1h). */
  revalidate: number;
  /**
   * Mantido por compatibilidade; só ativa `no-store` em dev se `DATOCMS_DEV_NO_STORE=1`
   * estiver explícito no ambiente, evitando esgotar a cota mensal da CDA em `next dev`.
   */
  bypassPublishedCacheInDev?: boolean;
};

/**
 * Draft: sempre `no-store` (Content Link + rascunhos).
 * Publicado: tags + ISR. Em desenvolvimento usa revalidate de 1h em vez de `no-store`
 * (a menos que `DATOCMS_DEV_NO_STORE=1` esteja definido).
 */
export function cdaFetchCache(
  options: CdaFetchCacheInput,
): Pick<DatocmsRequestOptions, "tags" | "revalidate" | "cache"> {
  if (options.includeDrafts) {
    return { tags: undefined, revalidate: false, cache: "no-store" };
  }

  const bypassDev =
    Boolean(options.bypassPublishedCacheInDev) &&
    process.env.NODE_ENV === "development" &&
    process.env.DATOCMS_DEV_NO_STORE === "1";
  if (bypassDev) {
    return { tags: undefined, revalidate: false, cache: "no-store" };
  }

  const revalidate =
    process.env.NODE_ENV === "development"
      ? Math.min(options.revalidate, DEV_REVALIDATE_SECONDS)
      : options.revalidate;

  return { tags: options.tags, revalidate, cache: undefined };
}
