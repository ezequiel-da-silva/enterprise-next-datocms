import type { AppLocale } from "@/constants/i18n";
import { DEFAULT_APP_LOCALE } from "@/constants/i18n";
import type { ContactSender } from "@/core/ports/contact-sender";
import {
  validateContactSubmission,
  type ContactValidationResult,
} from "@/core/use-cases/validate-contact-submission";
import { contactFormCopy } from "@/lib/i18n/contact-form-copy";

export type SubmitContactResult =
  | { ok: true; message: string }
  | { ok: false; fieldErrors?: Record<string, string>; message?: string };

export async function submitContactUseCase(
  input: unknown,
  sendMessage: ContactSender,
  locale: AppLocale = DEFAULT_APP_LOCALE,
): Promise<SubmitContactResult> {
  const copy = contactFormCopy(locale);
  const validated: ContactValidationResult = validateContactSubmission(input, locale);
  if (!validated.ok) {
    return { ok: false, fieldErrors: validated.fieldErrors };
  }

  const sent = await sendMessage({
    ...validated.data,
    submittedAt: new Date().toISOString(),
  });

  if (!sent.ok) {
    return {
      ok: false,
      message: copy.status.transportError,
    };
  }

  return {
    ok: true,
    message: copy.status.success,
  };
}

export type { ContactFormInput } from "@/core/entities/contact";
