import type { AppLocale } from "@/constants/i18n";
import type { BelfortObjectionItem, HormoziOffer } from "@/core/entities/shopify-metafields";
import { formatStorefrontMoney } from "@/lib/shopify/format-money";
import Image from "next/image";

export type SocialProofMedia = {
  id: string;
  kind: "image" | "video";
  url: string;
  caption: string;
  authorName: string;
};

type Props = {
  locale: AppLocale;
  currencyCode: string;
  currentPrice: number;
  hormoziOffer: HormoziOffer | null;
  objections: BelfortObjectionItem[];
  socialProofs?: SocialProofMedia[];
};

export function PdpConversionBlocks({
  locale,
  currencyCode,
  currentPrice,
  hormoziOffer,
  objections,
  socialProofs = [],
}: Props) {
  if (!hormoziOffer && objections.length === 0 && socialProofs.length === 0) {
    return null;
  }

  return (
    <div className="mt-8 space-y-6" data-ui-section="PdpConversionBlocks">
      {hormoziOffer ? (
        <section className="space-y-4 rounded-2xl border border-border bg-accent p-5 text-accent-foreground">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground">{hormoziOffer.headline}</h2>
            <p className="text-sm text-muted-foreground">{hormoziOffer.valueProposition}</p>
          </div>

          {hormoziOffer.anchorPriceBrl && hormoziOffer.anchorPriceBrl > currentPrice ? (
            <div className="flex flex-wrap items-baseline gap-2 text-sm">
              <span className="text-muted-foreground line-through">
                {formatStorefrontMoney(locale, hormoziOffer.anchorPriceBrl.toFixed(2), currencyCode)}
              </span>
              <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                {Math.round((1 - currentPrice / hormoziOffer.anchorPriceBrl) * 100)}% OFF
              </span>
            </div>
          ) : null}

          {hormoziOffer.bonuses.length > 0 ? (
            <ul className="space-y-2 border-t border-border pt-3">
              {hormoziOffer.bonuses.map((bonus) => (
                <li key={bonus.title} className="flex items-start justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-foreground">+ {bonus.title}</p>
                    {bonus.description ? (
                      <p className="text-xs text-muted-foreground">{bonus.description}</p>
                    ) : null}
                  </div>
                  {bonus.perceivedValueBrl ? (
                    <span className="shrink-0 text-xs font-semibold text-accent-foreground">
                      {formatStorefrontMoney(
                        locale,
                        bonus.perceivedValueBrl.toFixed(2),
                        currencyCode,
                      )}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="rounded-lg border border-border bg-background p-3 text-xs">
            <p className="font-semibold text-foreground">{hormoziOffer.guaranteeTitle}</p>
            <p className="mt-0.5 text-muted-foreground">{hormoziOffer.guaranteeDetails}</p>
          </div>
        </section>
      ) : null}

      {socialProofs.length > 0 ? (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {locale === "pt"
              ? "Clientes reais usando"
              : locale === "es"
                ? "Clientes reales"
                : "Verified customer proof"}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {socialProofs.map((proof) => (
              <figure
                key={proof.id}
                className="overflow-hidden rounded-xl border border-border bg-background"
              >
                {proof.kind === "video" ? (
                  <video
                    src={proof.url}
                    controls
                    preload="metadata"
                    playsInline
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  <div className="relative aspect-video w-full">
                    <Image
                      src={proof.url}
                      alt={proof.caption}
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <figcaption className="p-3 text-xs">
                  <p className="font-medium text-foreground">{proof.authorName}</p>
                  <p className="text-muted-foreground">{proof.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      {objections.length > 0 ? (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {locale === "pt"
              ? "Dúvidas frequentes antes de comprar"
              : locale === "es"
                ? "Preguntas frecuentes antes de comprar"
                : "Common questions before buying"}
          </h3>
          <div className="divide-y divide-border rounded-xl border border-border bg-background">
            {objections.map((item) => (
              <details key={item.question} className="group p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-foreground">
                  <span>{item.question}</span>
                  <span
                    aria-hidden
                    className="text-muted-foreground transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
