import type { AppLocale } from "@/constants/i18n";
import { toDatoSiteLocale } from "@/constants/i18n";
import { cdaFetchCache } from "@/infra/datocms/cda-fetch-cache";
import { datocmsFetch } from "@/infra/datocms/client";
import { dastPlainText } from "@/lib/datocms/dast-plain-text";
import { cache } from "react";

export type LegalPolicySlug = "termos-de-uso" | "privacidade" | "trocas-e-devolucoes";

export type LegalPolicyDocument = {
  slug: LegalPolicySlug;
  title: string;
  updatedAt: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
  showCookiePreferencesCta?: boolean;
};

const DATO_SLUG_CANDIDATES: Record<LegalPolicySlug, readonly string[]> = {
  "termos-de-uso": ["termos-de-uso", "terms-of-service", "terms", "terminos"],
  privacidade: ["privacidade", "politica-de-privacidade", "privacy-policy", "privacy", "privacidad"],
  "trocas-e-devolucoes": [
    "trocas-e-devolucoes",
    "politica-de-trocas-e-devolucoes",
    "returns",
    "refund-policy",
    "devoluciones",
  ],
};

const FALLBACK_POLICIES: Record<LegalPolicySlug, LegalPolicyDocument> = {
  "termos-de-uso": {
    slug: "termos-de-uso",
    title: "Termos de Uso",
    updatedAt: "2026-01-01",
    sections: [
      {
        heading: "1. Aceitação e Operação",
        paragraphs: [
          "Ao navegar e realizar compras nesta loja, você concorda com as condições descritas nestes Termos de Uso. Os pedidos são processados com checkout seguro hospedado pela Shopify.",
        ],
      },
      {
        heading: "2. Preços, Estoque e Entregas",
        paragraphs: [
          "Os preços exibidos correspondem à moeda do mercado selecionado. Pedidos com múltiplos itens podem ser enviados em remessas separadas para agilizar a entrega e evitar retenções alfandegárias, sem custo adicional de frete.",
        ],
      },
    ],
  },
  privacidade: {
    slug: "privacidade",
    title: "Política de Privacidade (LGPD)",
    updatedAt: "2026-01-01",
    showCookiePreferencesCta: true,
    sections: [
      {
        heading: "1. Tratamento de Dados Pessoais (Lei nº 13.709/2018)",
        paragraphs: [
          "Coletamos apenas os dados estritamente necessários para processamento de pedidos, emissão fiscal, entrega e suporte ao cliente. Scripts de analytics (GA4) só são carregados após aceite explícito no Banner de Cookies.",
        ],
      },
      {
        heading: "2. Direitos do Titular e Cookies",
        paragraphs: [
          "Você pode solicitar acesso, correção, portabilidade ou exclusão dos seus dados pessoais, bem como revogar o consentimento de cookies a qualquer momento pelo botão 'Preferências de Cookies' abaixo ou no rodapé.",
        ],
      },
    ],
  },
  "trocas-e-devolucoes": {
    slug: "trocas-e-devolucoes",
    title: "Política de Trocas e Devoluções",
    updatedAt: "2026-01-01",
    sections: [
      {
        heading: "1. Direito de Arrependimento (Prazo Legal de 7 Dias — CDC)",
        paragraphs: [
          "Conforme o Art. 49 do Código de Defesa do Consumidor (CDC), você tem até 7 (sete) dias corridos após o recebimento do pedido para solicitar a devolução por arrependimento, com reembolso integral.",
        ],
      },
      {
        heading: "2. Exigência Pública de Devolução Física para Análise",
        paragraphs: [
          "Para concluir qualquer solicitação de troca, reembolso por arrependimento ou defeito/avaria, é obrigatória a devolução física do produto — intacto (com embalagem original) ou avariado — ao endereço logístico informado pelo nosso suporte para inspeção técnica antes da liberação do estorno.",
        ],
      },
    ],
  },
};

export function isLegalPolicySlug(value: string): value is LegalPolicySlug {
  return value === "termos-de-uso" || value === "privacidade" || value === "trocas-e-devolucoes";
}

type DatoLegalPageResult = {
  allLegalPages: Array<{
    slug?: string | null;
    title?: string | null;
    _updatedAt?: string | null;
    content?: { value?: unknown } | null;
  }>;
};

const LEGAL_PAGE_BY_SLUGS_QUERY = /* GraphQL */ `
  query LegalPolicyBySlugs($locale: SiteLocale!, $slugs: [String!]) {
    allLegalPages(
      locale: $locale
      fallbackLocales: [pt_BR, en, es]
      filter: { slug: { in: $slugs } }
      first: 1
    ) {
      slug
      title
      _updatedAt
      content {
        value
      }
    }
  }
`;

const loadLegalPolicy = cache(
  async (locale: AppLocale, slug: LegalPolicySlug): Promise<LegalPolicyDocument> => {
    const fallback = FALLBACK_POLICIES[slug];
    const result = await datocmsFetch<DatoLegalPageResult>({
      query: LEGAL_PAGE_BY_SLUGS_QUERY,
      variables: {
        locale: toDatoSiteLocale(locale),
        slugs: [...DATO_SLUG_CANDIDATES[slug]],
      },
      ...cdaFetchCache({
        includeDrafts: false,
        tags: ["datocms:legal", `legal:${slug}`],
        revalidate: 86400,
      }),
    });

    if ("errors" in result) return fallback;
    const cmsPage = result.data.allLegalPages?.[0];
    if (!cmsPage?.title) return fallback;

    const plain = dastPlainText(cmsPage.content?.value);
    const paragraphs = plain
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (paragraphs.length === 0) return fallback;

    return {
      slug,
      title: cmsPage.title.trim(),
      updatedAt: cmsPage._updatedAt?.slice(0, 10) || fallback.updatedAt,
      sections: [{ heading: cmsPage.title.trim(), paragraphs }],
      showCookiePreferencesCta: slug === "privacidade",
    };
  },
);

export function getLegalPolicy(
  locale: AppLocale,
  slug: LegalPolicySlug,
): Promise<LegalPolicyDocument> {
  return loadLegalPolicy(locale, slug);
}
