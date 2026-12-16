"use client";

import { HONEYPOT_FIELD } from "@/constants/contact-form";
import type { AppLocale } from "@/constants/i18n";
import type { ContactActionState } from "@/core/entities/contact";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Textarea } from "@/components/atoms/textarea";
import { Field } from "@/components/molecules/field";
import {
  contactFormClientSchema,
  type ContactFormClientValues,
} from "@/core/entities/contact";
import { contactFormCopy } from "@/lib/i18n/contact-form-copy";
import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState, useEffect, useMemo, startTransition } from "react";
import { useForm } from "react-hook-form";

function toFormData(values: ContactFormClientValues, locale: AppLocale): FormData {
  const fd = new FormData();
  fd.append("name", values.name);
  fd.append("email", values.email);
  fd.append("message", values.message);
  fd.append("locale", locale);
  fd.append(HONEYPOT_FIELD, values[HONEYPOT_FIELD] ?? "");
  return fd;
}

export type ContactFormProps = {
  locale: AppLocale;
  action: (prev: ContactActionState, formData: FormData) => Promise<ContactActionState>;
  /** Copy CMS após sucesso; vazio usa a mensagem da Server Action. */
  successMessage?: string;
  /** Nota de privacidade abaixo do botão (stega preservada). */
  privacyNote?: string;
};

export function ContactForm({ locale, action, successMessage, privacyNote }: ContactFormProps) {
  const copy = contactFormCopy(locale);
  const [state, formAction, isPending] = useActionState(action, { status: "idle" });
  const schema = useMemo(() => contactFormClientSchema(locale), [locale]);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ContactFormClientValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
      [HONEYPOT_FIELD]: "",
    },
  });

  useEffect(() => {
    if (state.status === "success") {
      reset();
    }
    if (state.status === "error" && state.fieldErrors) {
      for (const [key, message] of Object.entries(state.fieldErrors)) {
        if (key === "name" || key === "email" || key === "message") {
          setError(key, { type: "server", message });
        }
      }
    }
  }, [state, reset, setError]);

  return (
    <form
      className="grid max-w-xl gap-6"
      noValidate
      aria-busy={isPending}
      action={formAction}
      onSubmit={handleSubmit((values) => {
        startTransition(() => {
          formAction(toFormData(values, locale));
        });
      })}
    >
      <input type="hidden" name="locale" value={locale} />

      <Field id="name" label={copy.name} error={errors.name?.message}>
        <Input
          id="name"
          autoComplete="name"
          required
          {...register("name")}
          className="rounded-lg shadow-none"
          aria-invalid={!!errors.name}
          aria-required="true"
        />
      </Field>

      <Field id="email" label={copy.email} error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          {...register("email")}
          className="rounded-lg shadow-none"
          aria-invalid={!!errors.email}
          aria-required="true"
        />
      </Field>

      <Field id="message" label={copy.message} error={errors.message?.message}>
        <Textarea
          id="message"
          rows={6}
          required
          {...register("message")}
          className="rounded-lg shadow-none"
          aria-invalid={!!errors.message}
          aria-required="true"
        />
      </Field>

      <div className="relative">
        <label htmlFor={HONEYPOT_FIELD} className="sr-only">
          {copy.honeypot}
        </label>
        <input
          id={HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="off"
          {...register(HONEYPOT_FIELD)}
          className="absolute left-0 top-0 h-px w-px opacity-0"
          aria-hidden
        />
      </div>

      {state.status === "error" && state.message ? (
        <p role="alert" className="text-xs text-destructive">
          {state.message}
        </p>
      ) : null}

      {state.status === "success" ? (
        <p role="status" className="text-xs text-muted-foreground">
          {successMessage || state.message}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending} variant="primary" className="h-12">
        {isPending ? copy.submitting : copy.submit}
      </Button>

      {privacyNote ? <p className="text-sm text-muted-foreground">{privacyNote}</p> : null}
    </form>
  );
}
