import { describe, expect, it, vi } from "vitest";
import type { ContactSender } from "@/core/ports/contact-sender";
import { submitContactUseCase } from "@/core/use-cases/submit-contact";
import { CONTACT_FORM_COPY } from "@/lib/i18n/contact-form-copy";

describe("submitContactUseCase", () => {
  it("returns localized field errors for invalid input (pt)", async () => {
    const send = vi.fn<ContactSender>();
    const result = await submitContactUseCase(
      { name: "A", email: "bad", message: "x" },
      send,
      "pt",
    );
    expect(result.ok).toBe(false);
    expect(send).not.toHaveBeenCalled();
    if (!result.ok) {
      expect(result.fieldErrors?.name).toBe(CONTACT_FORM_COPY.pt.errors.nameMin);
      expect(result.fieldErrors?.email).toBe(CONTACT_FORM_COPY.pt.errors.emailInvalid);
      expect(result.fieldErrors?.message).toBe(CONTACT_FORM_COPY.pt.errors.messageMin);
    }
  });

  it("returns localized field errors for invalid input (en)", async () => {
    const send = vi.fn<ContactSender>();
    const result = await submitContactUseCase(
      { name: "A", email: "bad", message: "x" },
      send,
      "en",
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors?.name).toBe(CONTACT_FORM_COPY.en.errors.nameMin);
      expect(result.fieldErrors?.email).toBe(CONTACT_FORM_COPY.en.errors.emailInvalid);
    }
  });

  it("returns localized field errors for invalid input (es)", async () => {
    const send = vi.fn<ContactSender>();
    const result = await submitContactUseCase(
      { name: "A", email: "bad", message: "x" },
      send,
      "es",
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors?.name).toBe(CONTACT_FORM_COPY.es.errors.nameMin);
      expect(result.fieldErrors?.message).toBe(CONTACT_FORM_COPY.es.errors.messageMin);
    }
  });

  it("sends valid submission with localized success (en)", async () => {
    const send = vi.fn<ContactSender>(async () => ({ ok: true }));
    const result = await submitContactUseCase(
      {
        name: "Jane Doe",
        email: "jane@example.com",
        message: "I need help with the product.",
      },
      send,
      "en",
    );
    expect(result.ok).toBe(true);
    expect(send).toHaveBeenCalledOnce();
    if (result.ok) {
      expect(result.message).toBe(CONTACT_FORM_COPY.en.status.success);
    }
  });

  it("surfaces localized transport errors", async () => {
    const send = vi.fn<ContactSender>(async () => ({ ok: false, reason: "transport_error" }));
    const result = await submitContactUseCase(
      {
        name: "João Souza",
        email: "joao@example.com",
        message: "Preciso de ajuda com o produto.",
      },
      send,
      "pt",
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toBe(CONTACT_FORM_COPY.pt.status.transportError);
    }
  });
});
