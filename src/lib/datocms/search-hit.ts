import type { StorefrontCollectionProduct } from "@/infra/shopify/storefront";

export type SearchHit = {
  id: string;
  title: string;
  href: string;
  kind: "page" | "post" | "author" | "product" | "collection";
  /** Enriched Storefront card when `kind === "product"`. */
  product?: StorefrontCollectionProduct;
};

/** Zero-result recovery: popular products + link to the main catalog. */
export type SearchRecovery = { products: SearchHit[]; href: string };

export type SearchResultsPayload = {
  hits: SearchHit[];
  error?: string;
  recovery?: SearchRecovery;
};
