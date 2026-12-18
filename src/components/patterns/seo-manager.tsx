import { serializeJsonForScript } from "@/lib/security/serialize-json-for-script";
import { stripStega } from "react-datocms/stega";

export type JsonLdNode = Record<string, unknown>;

type JsonLdProps = {
  graph: JsonLdNode | JsonLdNode[];
};

type JsonLdScriptSyncProps = JsonLdProps & {
  /** Optional — only needed on nonce CSP (session/draft) paths. */
  nonce?: string;
};

/**
 * Variante síncrona — usar quando o nonce já foi resolvido no componente pai async.
 * Em rotas públicas (CSP estático) omitir `nonce`.
 */
export function JsonLdScriptSync({ graph, nonce }: JsonLdScriptSyncProps) {
  const payload = (Array.isArray(graph) ? graph : [graph]).map((node) => {
    if (node && typeof node === "object" && "@context" in node) {
      const rest = { ...node };
      delete rest["@context"];
      return rest;
    }
    return node;
  });
  const cleanPayload = stripStega(payload);

  return (
    <script
      type="application/ld+json"
      nonce={nonce ?? undefined}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: serializeJsonForScript({
          "@context": "https://schema.org",
          "@graph": cleanPayload,
        }),
      }}
    />
  );
}

/**
 * Injeta JSON-LD (Schema.org) sem ler `headers()`/`getNonce()` — seguro para ISR em rotas públicas.
 */
export function JsonLdScript({ graph }: JsonLdProps) {
  return <JsonLdScriptSync graph={graph} />;
}

/**
 * Ponto único de integração SEO na UI: JSON-LD (metadata fica em `generateMetadata`).
 */
export function SeoManager(props: JsonLdProps) {
  return <JsonLdScript {...props} />;
}
