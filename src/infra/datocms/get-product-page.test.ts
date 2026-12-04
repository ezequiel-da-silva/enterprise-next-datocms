import { PRODUCT_PAGE_BY_HANDLE } from "@/infra/datocms/queries";
import { describe, expect, it } from "vitest";
import { PRODUCT_PAGE_BY_HANDLE_WITHOUT_REVIEW_MEDIA } from "./get-product-page";

describe("PRODUCT_PAGE_BY_HANDLE_WITHOUT_REVIEW_MEDIA", () => {
  it("drops only the review media selection", () => {
    expect(PRODUCT_PAGE_BY_HANDLE).toMatch(/verifiedRider\s+date\s+media \{/);
    expect(PRODUCT_PAGE_BY_HANDLE_WITHOUT_REVIEW_MEDIA).not.toMatch(/verifiedRider\s+date\s+media \{/);
    expect(PRODUCT_PAGE_BY_HANDLE_WITHOUT_REVIEW_MEDIA).toMatch(/verifiedRider\s+date\s+_editingUrl/);
    expect(PRODUCT_PAGE_BY_HANDLE_WITHOUT_REVIEW_MEDIA).toContain("baseImage");
    expect(PRODUCT_PAGE_BY_HANDLE_WITHOUT_REVIEW_MEDIA).toContain("questions");
  });
});
