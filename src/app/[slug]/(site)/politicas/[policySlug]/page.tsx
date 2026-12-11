import { Container } from "@/components/atoms/container";
import { CookiePreferencesButton } from "@/components/patterns/consent/cookie-preferences-button";
import { isAppLocale, type AppLocale } from "@/constants/i18n";
import { getLegalPolicy, isLegalPolicySlug } from "@/infra/datocms/get-legal-policy";
import { buildMetadata } from "@/lib/seo";
import { resolveSiteOgImage } from "@/lib/seo/resolve-site-og-image";
import { INCLUDE_DRAFTS_PUBLIC } from "@/lib/datocms/include-drafts";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ slug: string; policySlug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, policySlug } = await params;
  if (!isAppLocale(slug) || !isLegalPolicySlug(policySlug)) {
    return { title: "Política não encontrada" };
  }
  const locale = slug as AppLocale;
  const [policy, siteOg] = await Promise.all([
    getLegalPolicy(locale, policySlug),
    resolveSiteOgImage(locale, INCLUDE_DRAFTS_PUBLIC),
  ]);
  return buildMetadata({
    title: policy.title,
    description: policy.sections[0]?.paragraphs[0] ?? policy.title,
    path: `/${locale}/politicas/${policySlug}`,
    openGraphImage: siteOg,
    locale,
  });
}

export default async function LegalPolicyPage({ params }: Props) {
  const { slug, policySlug } = await params;
  if (!isAppLocale(slug) || !isLegalPolicySlug(policySlug)) {
    notFound();
  }

  const locale = slug as AppLocale;
  const policy = await getLegalPolicy(locale, policySlug);
  const cookieButtonLabel =
    locale === "pt"
      ? "Gerenciar preferências de cookies"
      : locale === "es"
        ? "Gestionar preferencias de cookies"
        : "Manage cookie preferences";

  return (
    <Container as="article" size="sm" name="LegalPolicyPage" className="space-y-8 py-12">
      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">{policy.title}</h1>
        <p className="text-xs text-muted-foreground">Última atualização: {policy.updatedAt}</p>
      </header>

      <div className="space-y-6">
        {policy.sections.map((section) => (
          <section key={section.heading} className="space-y-2">
            <h2 className="text-lg font-semibold text-foreground">{section.heading}</h2>
            {section.paragraphs.map((text, index) => (
              <p key={index} className="text-sm leading-relaxed text-muted-foreground">
                {text}
              </p>
            ))}
          </section>
        ))}
      </div>

      {policy.showCookiePreferencesCta ? (
        <div className="border-t border-border pt-6">
          <CookiePreferencesButton label={cookieButtonLabel} />
        </div>
      ) : null}
    </Container>
  );
}
