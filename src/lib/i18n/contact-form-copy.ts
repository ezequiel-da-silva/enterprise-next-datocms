import type { AppLocale } from "@/constants/i18n";

/**
 * Contact form labels + Zod / Server Action messages by locale.
 * Pure module: client form and server action both import from here (no next-intl).
 */
export type ContactFormCopy = {
  name: string;
  email: string;
  message: string;
  submit: string;
  submitting: string;
  honeypot: string;
  errors: {
    nameMin: string;
    nameMax: string;
    emailInvalid: string;
    emailMax: string;
    messageMin: string;
    messageMax: string;
  };
  status: {
    success: string;
    rateLimited: string;
    transportError: string;
  };
};

export const CONTACT_FORM_COPY: Record<AppLocale, ContactFormCopy> = {
  en: {
    name: "Name",
    email: "Email",
    message: "Message",
    submit: "Send",
    submitting: "Sending…",
    honeypot: "Do not fill in this field",
    errors: {
      nameMin: "Enter your name.",
      nameMax: "Name must be at most 120 characters.",
      emailInvalid: "Enter a valid email address.",
      emailMax: "Email must be at most 254 characters.",
      messageMin: "Message must be at least 10 characters.",
      messageMax: "Message must be at most 5000 characters.",
    },
    status: {
      success: "We received your message. We'll get back to you soon.",
      rateLimited: "Too many attempts. Wait a minute and try again.",
      transportError: "We couldn't send your message. Try again later.",
    },
  },
  pt: {
    name: "Nome",
    email: "E-mail",
    message: "Mensagem",
    submit: "Enviar",
    submitting: "Enviando…",
    honeypot: "Não preencha este campo",
    errors: {
      nameMin: "Informe seu nome.",
      nameMax: "O nome deve ter no máximo 120 caracteres.",
      emailInvalid: "E-mail inválido.",
      emailMax: "O e-mail deve ter no máximo 254 caracteres.",
      messageMin: "A mensagem deve ter pelo menos 10 caracteres.",
      messageMax: "A mensagem deve ter no máximo 5000 caracteres.",
    },
    status: {
      success: "Recebemos sua mensagem. Retornaremos em breve.",
      rateLimited: "Muitas tentativas. Aguarde um minuto e tente novamente.",
      transportError: "Não foi possível enviar a mensagem. Tente novamente mais tarde.",
    },
  },
  es: {
    name: "Nombre",
    email: "Correo electrónico",
    message: "Mensaje",
    submit: "Enviar",
    submitting: "Enviando…",
    honeypot: "No rellenes este campo",
    errors: {
      nameMin: "Indica tu nombre.",
      nameMax: "El nombre debe tener como máximo 120 caracteres.",
      emailInvalid: "Correo electrónico no válido.",
      emailMax: "El correo debe tener como máximo 254 caracteres.",
      messageMin: "El mensaje debe tener al menos 10 caracteres.",
      messageMax: "El mensaje debe tener como máximo 5000 caracteres.",
    },
    status: {
      success: "Recibimos tu mensaje. Te responderemos pronto.",
      rateLimited: "Demasiados intentos. Espera un minuto e inténtalo de nuevo.",
      transportError: "No pudimos enviar el mensaje. Inténtalo más tarde.",
    },
  },
};

export function contactFormCopy(locale: AppLocale): ContactFormCopy {
  return CONTACT_FORM_COPY[locale];
}