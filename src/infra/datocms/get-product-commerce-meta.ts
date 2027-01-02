import {
  belfortObjectionsSchema,
  hormoziOfferSchema,
  normalizeRepurchaseCycle,
  parseJsonMetafield,
  shopifyProductStatusSchema,
  type BelfortObjectionItem,
  type HormoziOffer,
  type ShopifyProductStatus,
} from "@/core/entities/shopify-metafields";
import { cdaFetchCache } from "@/infra/datocms/cda-fetch-cache";
import { datocmsFetch } from "@/infra/datocms/client";
import { logWarnThrottled } from "@/infra/observability/log-error";
import { cache } from "react";

export type ProductCommerceMeta = {
  shopifyStatus: ShopifyProductStatus;
  primaryCollectionHandle: string | null;
  redirectToCollectionOnArchive: boolean;
  ofertaHormozi: HormoziOffer | null;
  objecoesBelfort: BelfortObjectionItem[];
  cogsUsd: number | null;
  cicloRecompraDias: 0 | 30 | 60 | 90;
  pontosResgate: number;
};

type RawCommerceMetaResult = {
  productPage: {
    shopifyStatus?: string | null;
    primaryCollectionHandle?: string | null;
    redirectToCollectionOnArchive?: boolean | null;
    ofertaHormoziJson?: unknown;
    objecoesBelfortJson?: unknown;
    cogsUsd?: number | null;
    cicloRecompraDias?: number | null;
    pontosResgate?: number | null;
  } | null;
};

const PRODUCT_COMMERCE_META_QUERY = /* GraphQL */ `
  query ProductPageCommerceMeta($handle: String!) {
    productPage(filter: { shopifyHandle: { eq: $handle } }) {
      shopifyStatus
      primaryCollectionHandle
      redirectToCollectionOnArchive
      ofertaHormoziJson
      objecoesBelfortJson
      cogsUsd
      cicloRecompraDias
      pontosResgate
    }
  }
`;

/**
 * Isolated CDA read for Phase 1 hybrid-commerce fields on `product_page`.
 * Returns `null` when the migration has not yet been promoted to the target DatoCMS environment,
 * keeping PDPs and CI green without schema-drift crashes.
 */
const loadProductCommerceMeta = cache(
  async (handle: string, includeDrafts: boolean): Promise<ProductCommerceMeta | null> => {
    const result = await datocmsFetch<RawCommerceMetaResult>({
      query: PRODUCT_COMMERCE_META_QUERY,
      variables: { handle },
      includeDrafts,
      ...cdaFetchCache({
        includeDrafts,
        tags: ["datocms:product", `product:${handle}`],
        revalidate: 86400,
        bypassPublishedCacheInDev: true,
      }),
    });

    if ("errors" in result) {
      logWarnThrottled(
        "product-commerce-meta-unavailable",
        "datocms.product-commerce-meta",
        "Hybrid commerce fields unavailable on product_page; falling back to defaults",
      );
      return null;
    }

    const row = result.data.productPage;
    if (!row) return null;

    const parsedStatus = shopifyProductStatusSchema.safeParse(row.shopifyStatus);
    return {
      shopifyStatus: parsedStatus.success ? parsedStatus.data : "ACTIVE",
      primaryCollectionHandle: row.primaryCollectionHandle?.trim() || null,
      redirectToCollectionOnArchive: row.redirectToCollectionOnArchive === true,
      ofertaHormozi: parseJsonMetafield(row.ofertaHormoziJson, hormoziOfferSchema),
      objecoesBelfort:
        parseJsonMetafield(row.objecoesBelfortJson, belfortObjectionsSchema) ?? [],
      cogsUsd: typeof row.cogsUsd === "number" && Number.isFinite(row.cogsUsd) ? row.cogsUsd : null,
      cicloRecompraDias: normalizeRepurchaseCycle(row.cicloRecompraDias),
      pontosResgate:
        typeof row.pontosResgate === "number" && Number.isFinite(row.pontosResgate) && row.pontosResgate >= 0
          ? Math.floor(row.pontosResgate)
          : 0,
    };
  },
);

export function getProductCommerceMeta(
  handle: string,
  includeDrafts: boolean,
): Promise<ProductCommerceMeta | null> {
  return loadProductCommerceMeta(handle, includeDrafts);
}
