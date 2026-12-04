import { Client } from "datocms/lib/cma-client-node";

/**
 * Adds an optional `media` gallery to `product_review` so reviewers' photos can show on the PDP
 * (thumbnails + "With photos" filter). Idempotent; a no-op when the model is missing.
 */
export default async function productReviewMedia(client: Client): Promise<void> {
  const model = await client.itemTypes.find("product_review").catch(() => null);
  if (!model) return;

  const existing = await client.fields.find("product_review::media").catch(() => null);
  if (existing) return;

  await client.fields.create(model.id, {
    api_key: "media",
    label: "Photos",
    field_type: "gallery",
    hint: "Optional reviewer photos (max 4). Shown as thumbnails on the product page.",
    validators: {
      size: { max: 4 },
      extension: { predefined_list: "image" },
    },
  });
}
