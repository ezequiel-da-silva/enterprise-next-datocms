import type { AppLocale } from "@/constants/i18n";
import { SHOPIFY_STOREFRONT_API_VERSION as STOREFRONT_API_VERSION } from "@/infra/shopify/api-version";
import {
  SHOPIFY_CATALOG_REVALIDATE_SEC,
  SHOPIFY_CATALOG_TAG,
  SHOPIFY_PRODUCTS_TAG,
  shopifyProductTag,
} from "@/lib/shopify/cache-tags";
import { extractCatalogSizesFromOptions } from "@/lib/shopify/catalog-size-options";
import { shopifyCountryFromLocale } from "@/lib/shopify/locale-map";

function catalogCache(tags: string[]): { revalidate: number; tags: string[] } {
  return { revalidate: SHOPIFY_CATALOG_REVALIDATE_SEC, tags };
}

export type StorefrontMoney = {
  amount: string;
  currencyCode: string;
};

export type StorefrontProductImage = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};

export type StorefrontVideoSource = {
  url: string;
  mimeType: string;
};

/** Shopify-hosted gallery item from `product.media` (images + videos only). */
export type StorefrontProductMedia =
  | { kind: "image"; image: StorefrontProductImage }
  | {
      kind: "video";
      alt: string | null;
      previewImage: StorefrontProductImage | null;
      sources: StorefrontVideoSource[];
    };

export type StorefrontSelectedOption = {
  name: string;
  value: string;
};

export type StorefrontVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  quantityAvailable: number | null;
  price: StorefrontMoney;
  compareAtPrice: StorefrontMoney | null;
  selectedOptions: StorefrontSelectedOption[];
  image: StorefrontProductImage | null;
  sku: string | null;
  /** ISBN / UPC / GTIN from Shopify Admin when set on the variant. */
  barcode: string | null;
};

export type StorefrontProduct = {
  id: string;
  title: string;
  handle: string;
  vendor: string | null;
  availableForSale: boolean;
  featuredImage: StorefrontProductImage | null;
  images: StorefrontProductImage[];
  /** Ordered `media` (image + Shopify Video). Empty when the API omits media — use `images`. */
  media: StorefrontProductMedia[];
  priceRange: { minVariantPrice: StorefrontMoney };
  compareAtPriceRange: { minVariantPrice: StorefrontMoney } | null;
  variants: StorefrontVariant[];
};

const PRODUCT_BY_HANDLE_QUERY = /* GraphQL */ `
  query ProductByHandle($handle: String!, $country: CountryCode!) @inContext(country: $country) {
    product(handle: $handle) {
      id
      title
      handle
      vendor
      availableForSale
      featuredImage {
        url
        altText
        width
        height
      }
      images(first: 10) {
        nodes {
          url
          altText
          width
          height
        }
      }
      media(first: 10) {
        nodes {
          mediaContentType
          alt
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
          ... on Video {
            previewImage {
              url
              altText
              width
              height
            }
            sources {
              url
              mimeType
            }
          }
        }
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
      compareAtPriceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
      variants(first: 50) {
        nodes {
          id
          title
          availableForSale
          quantityAvailable
          sku
          barcode
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          selectedOptions {
            name
            value
          }
          image {
            url
            altText
            width
            height
          }
        }
      }
    }
  }
`;

function readEnv(name: "SHOPIFY_STORE_DOMAIN" | "SHOPIFY_STOREFRONT_ACCESS_TOKEN"): string | undefined {
  const raw = process.env[name];
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function shopDomain(): string | undefined {
  const raw = readEnv("SHOPIFY_STORE_DOMAIN");
  if (!raw) return undefined;
  return raw.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export function storefrontShopDomain(): string | undefined {
  return shopDomain();
}

/** POST to the Storefront API; `null` on missing env, network or HTTP error. Never cached. */
export async function storefrontGraphql(
  query: string,
  variables: Record<string, unknown>,
): Promise<{ data?: unknown; errors?: unknown } | null> {
  const shop = shopDomain();
  const token = readEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN");
  if (!shop || !token) return null;
  try {
    const res = await fetch(`https://${shop}/api/${STOREFRONT_API_VERSION}/graphql.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...storefrontAuthHeaders(token) },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as { data?: unknown; errors?: unknown };
  } catch {
    return null;
  }
}

/** Headless private tokens (`shpat_`) use a different header than the public hex token. */
export function storefrontAuthHeaders(token: string): Record<string, string> {
  if (token.startsWith("shpat_")) {
    return { "Shopify-Storefront-Private-Token": token };
  }
  return { "X-Shopify-Storefront-Access-Token": token };
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

export function readMoney(value: unknown): StorefrontMoney | null {
  const record = asRecord(value);
  if (!record) return null;
  const amount = typeof record.amount === "string" ? record.amount : null;
  const currencyCode = typeof record.currencyCode === "string" ? record.currencyCode : null;
  if (!amount || !currencyCode) return null;
  return { amount, currencyCode };
}

export function readImage(value: unknown): StorefrontProductImage | null {
  const record = asRecord(value);
  if (!record || typeof record.url !== "string" || !record.url.trim()) return null;
  return {
    url: record.url.trim(),
    altText: typeof record.altText === "string" ? record.altText : null,
    width: typeof record.width === "number" ? record.width : null,
    height: typeof record.height === "number" ? record.height : null,
  };
}

export function readSelectedOptions(value: unknown): StorefrontSelectedOption[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const record = asRecord(entry);
    if (!record || typeof record.name !== "string" || typeof record.value !== "string") return [];
    return [{ name: record.name, value: record.value }];
  });
}

function readImageNodes(value: unknown): StorefrontProductImage[] {
  const nodes = asRecord(value)?.nodes;
  if (!Array.isArray(nodes)) return [];
  return nodes.map(readImage).filter((image): image is StorefrontProductImage => image !== null);
}

function readVideoSources(value: unknown): StorefrontVideoSource[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const record = asRecord(entry);
    if (!record || typeof record.url !== "string" || !record.url.trim()) return [];
    const mimeType = typeof record.mimeType === "string" && record.mimeType.trim() ? record.mimeType.trim() : "video/mp4";
    return [{ url: record.url.trim(), mimeType }];
  });
}

/** Maps Storefront `media` nodes; skips Model3d / ExternalVideo / empty nodes. */
export function readProductMediaNodes(value: unknown): StorefrontProductMedia[] {
  const nodes = asRecord(value)?.nodes;
  if (!Array.isArray(nodes)) return [];
  const out: StorefrontProductMedia[] = [];
  for (const entry of nodes) {
    const record = asRecord(entry);
    if (!record) continue;
    const type =
      typeof record.mediaContentType === "string" ? record.mediaContentType.toUpperCase() : "";
    const alt = typeof record.alt === "string" ? record.alt : null;
    if (type === "IMAGE") {
      const image = readImage(record.image);
      if (!image) continue;
      out.push({
        kind: "image",
        image: alt && !image.altText ? { ...image, altText: alt } : image,
      });
      continue;
    }
    if (type === "VIDEO") {
      const sources = readVideoSources(record.sources);
      if (sources.length === 0) continue;
      out.push({
        kind: "video",
        alt,
        previewImage: readImage(record.previewImage),
        sources,
      });
    }
  }
  return out;
}

function readVariant(value: unknown): StorefrontVariant | null {
  const record = asRecord(value);
  if (!record || typeof record.id !== "string" || typeof record.title !== "string") return null;
  const price = readMoney(record.price);
  if (!price) return null;
  return {
    id: record.id,
    title: record.title,
    availableForSale: record.availableForSale === true,
    quantityAvailable: typeof record.quantityAvailable === "number" ? record.quantityAvailable : null,
    price,
    compareAtPrice: readMoney(record.compareAtPrice),
    selectedOptions: readSelectedOptions(record.selectedOptions),
    image: readImage(record.image),
    sku: readOptionalText(record.sku),
    barcode: readOptionalText(record.barcode),
  };
}

function readOptionalText(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function mapProduct(value: unknown): StorefrontProduct | null {
  const record = asRecord(value);
  if (!record) return null;
  if (typeof record.id !== "string" || typeof record.handle !== "string" || typeof record.title !== "string") {
    return null;
  }
  const minPrice = readMoney(asRecord(record.priceRange)?.minVariantPrice);
  if (!minPrice) return null;
  const compareAtMin = readMoney(asRecord(record.compareAtPriceRange)?.minVariantPrice);
  const variantNodes = asRecord(record.variants)?.nodes;
  const variants = Array.isArray(variantNodes)
    ? variantNodes.map(readVariant).filter((v): v is StorefrontVariant => v !== null)
    : [];
  return {
    id: record.id,
    title: record.title,
    handle: record.handle,
    vendor: readOptionalText(record.vendor),
    availableForSale: record.availableForSale === true,
    featuredImage: readImage(record.featuredImage),
    images: readImageNodes(record.images),
    media: readProductMediaNodes(record.media),
    priceRange: { minVariantPrice: minPrice },
    compareAtPriceRange: compareAtMin ? { minVariantPrice: compareAtMin } : null,
    variants,
  };
}

/**
 * Storefront GraphQL no servidor. Falha de rede ou token ausente → `null`
 * (o PDP continua com o título Dato).
 */
export type StorefrontCollectionProduct = {
  handle: string;
  title: string;
  availableForSale: boolean;
  featuredImage: StorefrontProductImage | null;
  /**
   * Alternate image for card hover / base toggle.
   * Prefer Dato `product_page.baseImage` when enriched; otherwise the second gallery image.
   */
  hoverImage: StorefrontProductImage | null;
  /** Dato `product_page.badge` api key (`new` | `limited` | `pro_model`); null when unset. */
  badge: string | null;
  /** Dato snowboard specs (catalog facets); null until enriched. */
  profile?: string | null;
  terrain?: string | null;
  riderLevel?: string | null;
  flex?: number | null;
  priceRange: { minVariantPrice: StorefrontMoney };
  /** Lowest compare-at across variants when Shopify exposes a range / variants. */
  compareAtPrice: StorefrontMoney | null;
  /** Normalized board lengths from variant options (catalog size facet). */
  sizes: string[];
  /** Dato review aggregate after {@link enrichCatalogProducts}; null when unset. */
  ratingSummary?: { average: number; count: number } | null;
};

export type StorefrontCollection = {
  id: string;
  handle: string;
  title: string;
  image: StorefrontProductImage | null;
  products: StorefrontCollectionProduct[];
};

export type StorefrontCollectionMeta = {
  handle: string;
  title: string;
  image: StorefrontProductImage | null;
};

const COLLECTION_META_QUERY = /* GraphQL */ `
  query CollectionMeta($handle: String!, $country: CountryCode!) @inContext(country: $country) {
    collection(handle: $handle) {
      handle
      title
      image {
        url
        altText
        width
        height
      }
    }
  }
`;

const COLLECTION_PRODUCT_FIELDS = `
  title
  handle
  availableForSale
  featuredImage {
    url
    altText
    width
    height
  }
  images(first: 2) {
    nodes {
      url
      altText
      width
      height
    }
  }
  priceRange {
    minVariantPrice {
      amount
      currencyCode
    }
  }
  compareAtPriceRange {
    minVariantPrice {
      amount
      currencyCode
    }
  }
  variants(first: 50) {
    nodes {
      availableForSale
      price {
        amount
        currencyCode
      }
      compareAtPrice {
        amount
        currencyCode
      }
      selectedOptions {
        name
        value
      }
    }
  }
`;

const COLLECTION_BY_HANDLE_QUERY = /* GraphQL */ `
  query CollectionByHandle($handle: String!, $country: CountryCode!) @inContext(country: $country) {
    collection(handle: $handle) {
      id
      handle
      title
      image {
        url
        altText
        width
        height
      }
      products(first: 50) {
        nodes {
          ${COLLECTION_PRODUCT_FIELDS}
        }
      }
    }
  }
`;

const PRODUCTS_QUERY = /* GraphQL */ `
  query StorefrontProducts($country: CountryCode!) @inContext(country: $country) {
    products(first: 50) {
      nodes {
        ${COLLECTION_PRODUCT_FIELDS}
      }
    }
  }
`;

const BEST_SELLERS_QUERY = /* GraphQL */ `
  query StorefrontBestSellers($country: CountryCode!, $first: Int!) @inContext(country: $country) {
    products(first: $first, sortKey: BEST_SELLING) {
      nodes {
        ${COLLECTION_PRODUCT_FIELDS}
      }
    }
  }
`;

function mapCollectionProduct(value: unknown): StorefrontCollectionProduct | null {
  const record = asRecord(value);
  if (!record) return null;
  if (typeof record.handle !== "string" || typeof record.title !== "string") return null;
  const minPrice = readMoney(asRecord(record.priceRange)?.minVariantPrice);
  if (!minPrice) return null;
  const featuredImage = readImage(record.featuredImage);
  const imageNodes = asRecord(record.images)?.nodes;
  const gallery = Array.isArray(imageNodes)
    ? imageNodes.map(readImage).filter((img): img is NonNullable<ReturnType<typeof readImage>> => img !== null)
    : [];
  const second = gallery.find((img) => img.url !== featuredImage?.url) ?? null;
  const variantNodes = asRecord(record.variants)?.nodes;
  const optionLists: StorefrontSelectedOption[][] = [];
  const compareAts: StorefrontMoney[] = [];
  if (Array.isArray(variantNodes)) {
    for (const node of variantNodes) {
      const row = asRecord(node);
      if (!row) continue;
      optionLists.push(readSelectedOptions(row.selectedOptions));
      const compareAt = readMoney(row.compareAtPrice);
      if (compareAt) compareAts.push(compareAt);
    }
  }
  const compareAtFromRange = readMoney(asRecord(record.compareAtPriceRange)?.minVariantPrice);
  const compareAtFromVariants =
    compareAts.sort((a, b) => Number.parseFloat(a.amount) - Number.parseFloat(b.amount))[0] ?? null;
  return {
    handle: record.handle,
    title: record.title,
    availableForSale: record.availableForSale === true,
    featuredImage,
    hoverImage: second,
    badge: null,
    priceRange: { minVariantPrice: minPrice },
    compareAtPrice: compareAtFromRange ?? compareAtFromVariants,
    sizes: extractCatalogSizesFromOptions(optionLists),
  };
}

function mapCollection(value: unknown): StorefrontCollection | null {
  const record = asRecord(value);
  if (!record) return null;
  if (typeof record.id !== "string" || typeof record.handle !== "string" || typeof record.title !== "string") {
    return null;
  }
  const productNodes = asRecord(record.products)?.nodes;
  const products = Array.isArray(productNodes)
    ? productNodes.map(mapCollectionProduct).filter((p): p is StorefrontCollectionProduct => p !== null)
    : [];
  return {
    id: record.id,
    handle: record.handle,
    title: record.title,
    image: readImage(record.image),
    products,
  };
}

/**
 * Storefront GraphQL no servidor. Falha de rede ou token ausente → `null`
 * (o PDP continua com o título Dato).
 */
export async function getStorefrontProductByHandle(
  handle: string,
  locale: AppLocale,
): Promise<StorefrontProduct | null> {
  const shop = shopDomain();
  const token = readEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN");
  const trimmed = handle.trim();
  if (!shop || !token || !trimmed) return null;

  const url = `https://${shop}/api/${STOREFRONT_API_VERSION}/graphql.json`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...storefrontAuthHeaders(token),
      },
      body: JSON.stringify({
        query: PRODUCT_BY_HANDLE_QUERY,
        variables: { handle: trimmed, country: shopifyCountryFromLocale(locale) },
      }),
      next: catalogCache([shopifyProductTag(trimmed), SHOPIFY_PRODUCTS_TAG]),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { product?: unknown } };
    return mapProduct(json.data?.product);
  } catch {
    return null;
  }
}

export async function getStorefrontCollectionByHandle(
  handle: string,
  locale: AppLocale,
): Promise<StorefrontCollection | null> {
  const shop = shopDomain();
  const token = readEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN");
  const trimmed = handle.trim();
  if (!shop || !token || !trimmed) return null;

  const url = `https://${shop}/api/${STOREFRONT_API_VERSION}/graphql.json`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...storefrontAuthHeaders(token),
      },
      body: JSON.stringify({
        query: COLLECTION_BY_HANDLE_QUERY,
        variables: { handle: trimmed, country: shopifyCountryFromLocale(locale) },
      }),
      next: catalogCache([SHOPIFY_CATALOG_TAG]),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { collection?: unknown } };
    return mapCollection(json.data?.collection);
  } catch {
    return null;
  }
}

export async function getStorefrontCollectionMeta(
  handle: string,
  locale: AppLocale,
): Promise<StorefrontCollectionMeta | null> {
  const shop = shopDomain();
  const token = readEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN");
  const trimmed = handle.trim();
  if (!shop || !token || !trimmed) return null;

  const url = `https://${shop}/api/${STOREFRONT_API_VERSION}/graphql.json`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...storefrontAuthHeaders(token),
      },
      body: JSON.stringify({
        query: COLLECTION_META_QUERY,
        variables: { handle: trimmed, country: shopifyCountryFromLocale(locale) },
      }),
      next: catalogCache([SHOPIFY_CATALOG_TAG]),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { collection?: unknown } };
    const record = asRecord(json.data?.collection);
    if (!record || typeof record.handle !== "string" || typeof record.title !== "string") return null;
    return {
      handle: record.handle,
      title: record.title,
      image: readImage(record.image),
    };
  } catch {
    return null;
  }
}

export async function getStorefrontProducts(locale: AppLocale): Promise<StorefrontCollectionProduct[]> {
  const shop = shopDomain();
  const token = readEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN");
  if (!shop || !token) return [];

  const url = `https://${shop}/api/${STOREFRONT_API_VERSION}/graphql.json`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...storefrontAuthHeaders(token),
      },
      body: JSON.stringify({
        query: PRODUCTS_QUERY,
        variables: { country: shopifyCountryFromLocale(locale) },
      }),
      next: catalogCache([SHOPIFY_CATALOG_TAG]),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: { products?: { nodes?: unknown } } };
    const nodes = json.data?.products?.nodes;
    if (!Array.isArray(nodes)) return [];
    return nodes
      .map(mapCollectionProduct)
      .filter((product): product is StorefrontCollectionProduct => product !== null);
  } catch {
    return [];
  }
}

/** Top sellers (Storefront `BEST_SELLING`) for zero-result recovery. Failures → `[]`. */
export async function getStorefrontBestSellers(
  locale: AppLocale,
  first = 3,
): Promise<StorefrontCollectionProduct[]> {
  const shop = shopDomain();
  const token = readEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN");
  if (!shop || !token) return [];

  const url = `https://${shop}/api/${STOREFRONT_API_VERSION}/graphql.json`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...storefrontAuthHeaders(token),
      },
      body: JSON.stringify({
        query: BEST_SELLERS_QUERY,
        variables: { country: shopifyCountryFromLocale(locale), first },
      }),
      next: catalogCache([SHOPIFY_CATALOG_TAG]),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: { products?: { nodes?: unknown } } };
    const nodes = json.data?.products?.nodes;
    if (!Array.isArray(nodes)) return [];
    return nodes
      .map(mapCollectionProduct)
      .filter((product): product is StorefrontCollectionProduct => product !== null)
      .slice(0, first);
  } catch {
    return [];
  }
}

export async function getStorefrontProductsByHandles(
  handles: string[],
  locale: AppLocale,
): Promise<StorefrontCollectionProduct[]> {
  const unique = [...new Set(handles.map((handle) => handle.trim()).filter(Boolean))];
  if (unique.length === 0) return [];
  const cards = await Promise.all(unique.map((handle) => getStorefrontProductByHandle(handle, locale)));
  const byHandle = new Map(
    cards
      .filter((product): product is StorefrontProduct => product !== null)
      .map((product) => [
        product.handle,
        {
          handle: product.handle,
          title: product.title,
          availableForSale: product.availableForSale,
          featuredImage: product.featuredImage,
          hoverImage:
            product.images.find((img) => img?.url && img.url !== product.featuredImage?.url) ?? null,
          badge: null,
          priceRange: product.priceRange,
          compareAtPrice: product.compareAtPriceRange?.minVariantPrice ?? null,
          sizes: extractCatalogSizesFromOptions(product.variants.map((variant) => variant.selectedOptions)),
        } satisfies StorefrontCollectionProduct,
      ]),
  );
  return unique.flatMap((handle) => {
    const card = byHandle.get(handle);
    return card ? [card] : [];
  });
}

const SHOP_PRIVACY_POLICY_QUERY = /* GraphQL */ `
  query ShopPrivacyPolicy {
    shop {
      privacyPolicy {
        url
      }
    }
  }
`;

/** Privacy policy page configured in Shopify admin (Settings → Policies); `null` when unset. */
export async function getShopPrivacyPolicyUrl(): Promise<string | null> {
  const shop = shopDomain();
  const token = readEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN");
  if (!shop || !token) return null;

  try {
    const res = await fetch(`https://${shop}/api/${STOREFRONT_API_VERSION}/graphql.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...storefrontAuthHeaders(token) },
      body: JSON.stringify({ query: SHOP_PRIVACY_POLICY_QUERY, variables: {} }),
      next: catalogCache([SHOPIFY_CATALOG_TAG]),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { shop?: unknown } };
    const url = asRecord(asRecord(json.data?.shop)?.privacyPolicy)?.url;
    return typeof url === "string" && url.startsWith("https://") ? url : null;
  } catch {
    return null;
  }
}
