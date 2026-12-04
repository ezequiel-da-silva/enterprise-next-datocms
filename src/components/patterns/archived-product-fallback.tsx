import { Button } from "@/components/atoms/button";
import { Container } from "@/components/atoms/container";
import type { AppLocale } from "@/constants/i18n";
import { productPagePath } from "@/lib/datocms/product-page-path";
import Image from "next/image";
import Link from "next/link";

export type SimilarProductCard = {
  handle: string;
  title: string;
  imageUrl: string | null;
  priceFormatted: string | null;
};

type Props = {
  locale: AppLocale;
  productTitle: string;
  collectionPath: string;
  similarProducts: SimilarProductCard[];
};

export function ArchivedProductFallback({
  locale,
  productTitle,
  collectionPath,
  similarProducts,
}: Props) {
  const copy =
    locale === "pt"
      ? {
          badge: "Produto encerrado",
          heading: `${productTitle} não está mais disponível`,
          body: "Este item foi descontinuado ou arquivado, mas selecionamos alternativas semelhantes disponíveis agora.",
          cta: "Ver coleção principal",
        }
      : locale === "es"
        ? {
            badge: "Producto discontinuado",
            heading: `${productTitle} ya no está disponible`,
            body: "Este artículo fue archivado, pero seleccionamos alternativas similares disponibles hoy.",
            cta: "Ver colección principal",
          }
        : {
            badge: "Discontinued product",
            heading: `${productTitle} is no longer available`,
            body: "This item has been archived, but here are similar products currently in stock.",
            cta: "Browse main collection",
          };

  return (
    <Container as="section" size="lg" name="ArchivedProductFallback" className="space-y-8 py-12">
      <div className="space-y-3 rounded-2xl border border-border bg-muted/40 p-6 md:p-8">
        <span className="inline-block rounded-full bg-muted px-3 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {copy.badge}
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          {copy.heading}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">{copy.body}</p>
        <div className="pt-2">
          <Button asChild variant="primary">
            <Link href={collectionPath}>{copy.cta}</Link>
          </Button>
        </div>
      </div>

      {similarProducts.length > 0 ? (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {similarProducts.map((item) => (
            <li key={item.handle} className="rounded-xl border border-border bg-background p-3">
              <Link href={productPagePath(locale, item.handle)} className="block space-y-2">
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <p className="line-clamp-2 text-sm font-medium text-foreground">{item.title}</p>
                {item.priceFormatted ? (
                  <p className="text-sm font-semibold text-foreground">{item.priceFormatted}</p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </Container>
  );
}
