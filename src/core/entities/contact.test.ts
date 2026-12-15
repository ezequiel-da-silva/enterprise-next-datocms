import { describe, expect, it } from "vitest";
import { contactFormSchema } from "@/core/entities/contact";
import { CONTACT_FORM_COPY } from "@/lib/i18n/contact-form-copy";

describe("contactFormSchema", () => {
  it.each(["en", "pt", "es"] as const)("localizes validation messages for %s", (locale) => {
    const parsed = contactFormSchema(locale).safeParse({
      name: "A",
      email: "not-an-email",
      message: "short",
    });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;
    const byPath = Object.fromEntries(
      parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
    );
    expect(byPath.name).toBe(CONTACT_FORM_COPY[locale].errors.nameMin);
    expect(byPath.email).toBe(CONTACT_FORM_COPY[locale].errors.emailInvalid);
    expect(byPath.message).toBe(CONTACT_FORM_COPY[locale].errors.messageMin);
  });

  it("accepts a valid payload", () => {
    const parsed = contactFormSchema("en").safeParse({
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: "Hello, I have a question about shipping.",
    });
    expect(parsed.success).toBe(true);
  });
});