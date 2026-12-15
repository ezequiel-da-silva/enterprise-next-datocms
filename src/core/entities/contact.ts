import "@/core/zod-jitless";
import { HONEYPOT_FIELD } from "@/constants/contact-form";
import type { AppLocale } from "@/constants/i18n";
import { DEFAULT_APP_LOCALE } from "@/constants/i18n";
import { contactFormCopy } from "@/lib/i18n/contact-form-copy";
import { z } from "zod";

export function contactFormSchema(locale: AppLocale = DEFAULT_APP_LOCALE) {
  const { errors } = contactFormCopy(locale);
  return z.object({
    name: z.string().trim().min(2, errors.nameMin).max(120, errors.nameMax),
    email: z.string().trim().email(errors.emailInvalid).max(254, errors.emailMax),
    message: z
      .string()
      .trim()
      .min(10, errors.messageMin)
      .max(5000, errors.messageMax),
  });
}

/** Cliente (RHF): inclui honeypot sem validar conteúdo — o servidor aplica a armadilha. */
export function contactFormClientSchema(locale: AppLocale = DEFAULT_APP_LOCALE) {
  return contactFormSchema(locale).extend({
    [HONEYPOT_FIELD]: z.string().max(200).optional(),
  });
}

export type ContactFormInput = z.infer<ReturnType<typeof contactFormSchema>>;
export type ContactFormClientValues = z.infer<ReturnType<typeof contactFormClientSchema>>;

export type ContactActionState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; fieldErrors?: Record<string, string>; message?: string };
