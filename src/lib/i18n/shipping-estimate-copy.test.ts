import { describe, expect, it } from "vitest";
import { APP_LOCALES } from "@/constants/i18n";
import {
  SHIPPING_ESTIMATE_COPY,
  shippingEstimateCopyFor,
} from "@/lib/i18n/shipping-estimate-copy";

describe("shippingEstimateCopyFor", () => {
  it.each(APP_LOCALES)("returns complete copy for %s", (locale) => {
    const copy = shippingEstimateCopyFor(locale);
    expect(copy).toBe(SHIPPING_ESTIMATE_COPY[locale]);
    expect(copy.cepLabel).toBeTruthy();
    expect(copy.cepPlaceholder).toBe("00000-000");
    expect(copy.submit).toBeTruthy();
    expect(copy.invalidCep).toBeTruthy();
    expect(copy.error).toBeTruthy();
    expect(copy.etaPrefix).toBeTruthy();
  });

  it("keeps Portuguese distinct from English", () => {
    expect(shippingEstimateCopyFor("pt").cepLabel).not.toBe(
      shippingEstimateCopyFor("en").cepLabel,
    );
  });
});
