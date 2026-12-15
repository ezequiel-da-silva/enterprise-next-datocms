"use server";

import { HONEYPOT_FIELD } from "@/constants/contact-form";
import { isAppLocale, type AppLocale, DEFAULT_APP_LOCALE } from "@/constants/i18n";
import type { ContactActionState } from "@/core/entities/contact";
import { submitContactUseCase } from "@/core/use-cases/submit-contact";
import { sendContactMessage } from "@/infra/contact/send-contact";
import { contactFormCopy } from "@/lib/i18n/contact-form-copy";
import { getClientIpKey } from "@/lib/security/client-ip";
import { checkRateLimit } from "@/infra/security/rate-limit";

async function normalizeBotDelay(): Promise<void> {
  await new Promise((r) => setTimeout(r, 250 + Math.floor(Math.random() * 120)));
}

function localeFromFormData(formData: FormData): AppLocale {
  const raw = String(formData.get("locale") ?? "");
  return isAppLocale(raw) ? raw : DEFAULT_APP_LOCALE;
}

export async function submitContact(
  _prev: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  const locale = localeFromFormData(formData);
  const copy = contactFormCopy(locale);
  const honeypot = String(formData.get(HONEYPOT_FIELD) ?? "");

  if (honeypot.trim().length > 0) {
    await normalizeBotDelay();
    return { status: "success", message: copy.status.success };
  }

  const ipKey = await getClientIpKey("contact");
  const rate = await checkRateLimit(ipKey, { limit: 5, windowMs: 60_000 });
  if (!rate.ok) {
    return {
      status: "error",
      message: copy.status.rateLimited,
    };
  }

  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  };

  const result = await submitContactUseCase(raw, sendContactMessage, locale);

  if (!result.ok) {
    return {
      status: "error",
      fieldErrors: result.fieldErrors,
      message: result.message,
    };
  }

  return { status: "success", message: result.message };
}
