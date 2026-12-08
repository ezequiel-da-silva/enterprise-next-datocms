/**
 * Pure AEO/GEO backfill proposals for published `product_page` records.
 * Fills only fields that would fail `auditProductAeo` — never overwrites valid copy.
 * CMA I/O lives in `scripts/backfill-product-aeo.ts`.
 */
import {
  AEO_AUDIT_LOCALES,
  auditProductAeo,
  classifyAeoProductKind,
  type AeoAuditLocale,
  type AeoFinding,
  type AeoProductAuditInput,
  type AeoProductKind,
} from "@/lib/datocms/aeo-product-audit";
import { parseSizeChart, type SizeChartRow } from "@/lib/datocms/parse-size-chart";

export type AeoLocalizedCopy = Record<AeoAuditLocale, string>;

export type AeoBoardSpecSeed = {
  match: string;
  profile: string;
  flex: number;
  terrain: string;
  riderLevel: string;
  core: AeoLocalizedCopy;
  sizeChart: SizeChartRow[];
};

/** Known demo boards — same engineering facts as `setup-snowboard-specs-model.ts`. */
export const AEO_BOARD_SPEC_SEEDS: readonly AeoBoardSpecSeed[] = [
  {
    match: "hydrogen",
    profile: "hybrid",
    flex: 6,
    terrain: "all_mountain",
    riderLevel: "intermediate",
    core: {
      en: "FSC Certified Poplar & Paulownia Core",
      pt_BR: "Núcleo de choupo e paulownia com certificação FSC",
      es: "Núcleo de álamo y paulownia con certificación FSC",
    },
    sizeChart: [
      { length: 152, riderWeightKg: "55-70", waistWidthMm: 248 },
      { length: 156, riderWeightKg: "65-80", waistWidthMm: 252 },
      { length: 160, riderWeightKg: "75-95", waistWidthMm: 256 },
    ],
  },
  {
    match: "liquid",
    profile: "rocker",
    flex: 4,
    terrain: "powder",
    riderLevel: "advanced",
    core: {
      en: "Paulownia core with beech stringers",
      pt_BR: "Núcleo de paulownia com longarinas de faia",
      es: "Núcleo de paulownia con largueros de haya",
    },
    sizeChart: [
      { length: 148, riderWeightKg: "50-65", waistWidthMm: 246 },
      { length: 154, riderWeightKg: "60-80", waistWidthMm: 252 },
    ],
  },
  {
    match: "complete",
    profile: "camber",
    flex: 5,
    terrain: "all_mountain",
    riderLevel: "intermediate",
    core: {
      en: "Poplar core with carbon stringers",
      pt_BR: "Núcleo de choupo com longarinas de carbono",
      es: "Núcleo de álamo con largueros de carbono",
    },
    sizeChart: [
      { length: 154, riderWeightKg: "60-78", waistWidthMm: 250 },
      { length: 158, riderWeightKg: "70-88", waistWidthMm: 254 },
      { length: 162, riderWeightKg: "80-100", waistWidthMm: 258 },
    ],
  },
  {
    match: "multi-managed",
    profile: "hybrid",
    flex: 7,
    terrain: "freeride",
    riderLevel: "advanced",
    core: {
      en: "Bamboo and poplar core with dampening layer",
      pt_BR: "Núcleo de bambu e choupo com camada amortecedora",
      es: "Núcleo de bambú y álamo con capa amortiguadora",
    },
    sizeChart: [
      { length: 156, riderWeightKg: "65-82", waistWidthMm: 253 },
      { length: 160, riderWeightKg: "75-95", waistWidthMm: 257 },
      { length: 164, riderWeightKg: "85-105", waistWidthMm: 261 },
    ],
  },
  {
    match: "videographer",
    profile: "flat",
    flex: 3,
    terrain: "freestyle",
    riderLevel: "beginner",
    core: {
      en: "Soft poplar core for park and filming sessions",
      pt_BR: "Núcleo macio de choupo para park e sessões de filmagem",
      es: "Núcleo suave de álamo para park y sesiones de grabación",
    },
    sizeChart: [
      { length: 148, riderWeightKg: "45-62", waistWidthMm: 244 },
      { length: 152, riderWeightKg: "55-72", waistWidthMm: 248 },
      { length: 156, riderWeightKg: "65-82", waistWidthMm: 252 },
    ],
  },
];

export const AEO_GENERIC_BOARD_SPECS: Omit<AeoBoardSpecSeed, "match"> = {
  profile: "camber",
  flex: 5,
  terrain: "all_mountain",
  riderLevel: "intermediate",
  core: {
    en: "Poplar wood core with fiberglass laminate",
    pt_BR: "Núcleo de choupo com laminado de fibra de vidro",
    es: "Núcleo de álamo con laminado de fibra de vidrio",
  },
  sizeChart: [
    { length: 152, riderWeightKg: "55-70", waistWidthMm: 248 },
    { length: 156, riderWeightKg: "65-82", waistWidthMm: 252 },
    { length: 160, riderWeightKg: "75-95", waistWidthMm: 256 },
  ],
};

/**
 * Minimal values that satisfy `setup-product-page-publish-gates` (required profile/flex/
 * terrain/rider_level/size_chart on every product_page). Non-board SKUs still need these
 * to publish SEO/description/FAQ to the CDA — AEO audit ignores them for non_board.
 */
export const AEO_NON_BOARD_PUBLISH_GATE_SPECS = {
  profile: "flat",
  flex: 1,
  terrain: "all_mountain",
  riderLevel: "beginner",
  sizeChart: [{ length: 100, riderWeightKg: "n/a", waistWidthMm: 100 }] satisfies SizeChartRow[],
};

export type AeoBackfillPlan = {
  handle: string;
  kind: AeoProductKind;
  /** Human-readable change list for dry-run logs. */
  changes: string[];
  description?: Partial<Record<AeoAuditLocale, string>>;
  seo?: Partial<Record<AeoAuditLocale, { title: string; description: string }>>;
  coreMaterial?: Partial<Record<AeoAuditLocale, string>>;
  faq?: { question: AeoLocalizedCopy; answer: AeoLocalizedCopy };
  specs?: { profile: string; flex: number; terrain: string; riderLevel: string };
  sizeChart?: SizeChartRow[];
  baseImageAlt?: string;
};

function trimText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function displayName(handle: string, title: string | null | undefined): string {
  const fromTitle = trimText(title);
  if (fromTitle) return fromTitle;
  return handle
    .replace(/^the-/i, "")
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function clip(text: string, max: number): string {
  const t = text.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).trimEnd()}…`;
}

function resolveBoardSeed(handle: string): Omit<AeoBoardSpecSeed, "match"> {
  const h = handle.toLowerCase();
  const matched = AEO_BOARD_SPEC_SEEDS.find((s) => h.includes(s.match));
  if (!matched) return AEO_GENERIC_BOARD_SPECS;
  return {
    profile: matched.profile,
    flex: matched.flex,
    terrain: matched.terrain,
    riderLevel: matched.riderLevel,
    core: matched.core,
    sizeChart: matched.sizeChart,
  };
}

function boardDescriptions(name: string): AeoLocalizedCopy {
  return {
    en: `${name} is built for intermediate all-mountain riders who want predictable edge hold, a balanced flex, and a clear size guide so you can match length to rider weight without guesswork.`,
    pt_BR: `${name} é feita para riders intermediários de all-mountain que querem grip previsível, flex equilibrado e um guia de tamanhos claro para alinhar o comprimento ao peso do rider.`,
    es: `${name} está pensada para riders intermedios all-mountain que buscan agarre predecible, flex equilibrado y una guía de tallas clara para emparejar el largo con el peso del rider.`,
  };
}

function giftCardDescriptions(): AeoLocalizedCopy {
  return {
    en: "Digital gift card for our store: choose an amount at checkout, send by email, and let friends pick snowboards or accessories when they are ready — no expiry anxiety, no board specs required.",
    pt_BR:
      "Cartão-presente digital da loja: escolhe o valor no checkout, envia por e-mail e deixa amigos escolherem pranchas ou acessórios quando quiserem — sem ficha técnica de snowboard.",
    es: "Tarjeta regalo digital de la tienda: elige el importe en el checkout, envíala por email y deja que elijan tablas o accesorios cuando quieran — sin ficha técnica de snowboard.",
  };
}

function skiWaxDescriptions(): AeoLocalizedCopy {
  return {
    en: "Ski and snowboard wax for tune-ups and selling-plan demos: apply on a clean base for smoother glide on hardpack. This is a care accessory — not a board — so use product directions rather than a size chart.",
    pt_BR:
      "Cera para ski e snowboard em manutenções e demos de selling plans: aplique numa base limpa para melhor deslize em pista dura. É um acessório de cuidado — não uma prancha — use as instruções do produto.",
    es: "Cera para ski y snowboard en mantenimientos y demos de selling plans: aplícala en una base limpia para mejor deslizamiento en pista dura. Es un accesorio de cuidado — no una tabla — sigue las instrucciones del producto.",
  };
}

function descriptionsFor(kind: AeoProductKind, handle: string, name: string): AeoLocalizedCopy {
  if (handle.includes("gift-card") || handle === "gift-card") return giftCardDescriptions();
  if (/ski-wax/i.test(handle)) return skiWaxDescriptions();
  if (kind === "board") return boardDescriptions(name);
  return {
    en: `${name} is a store catalog product with clear use cases for riders and shoppers. Read the FAQ for shipping, returns, and how to choose before you add it to cart.`,
    pt_BR: `${name} é um produto do catálogo com usos claros para riders e compradores. Consulte o FAQ sobre frete, devolução e como escolher antes de adicionar ao carrinho.`,
    es: `${name} es un producto del catálogo con usos claros para riders y compradores. Consulta el FAQ sobre envío, devoluciones y cómo elegir antes de añadirlo al carrito.`,
  };
}

function seoFor(name: string, kind: AeoProductKind): Record<AeoAuditLocale, { title: string; description: string }> {
  if (kind === "non_board" && /gift/i.test(name)) {
    return {
      en: {
        title: clip("Gift Card | Store Credit", 60),
        description: clip("Buy a digital gift card for snowboards and accessories. Email delivery after checkout.", 160),
      },
      pt_BR: {
        title: clip("Cartão-presente | Crédito na loja", 60),
        description: clip("Compre um cartão-presente digital para pranchas e acessórios. Entrega por e-mail após o checkout.", 160),
      },
      es: {
        title: clip("Tarjeta regalo | Crédito en tienda", 60),
        description: clip("Compra una tarjeta regalo digital para tablas y accesorios. Entrega por email tras el checkout.", 160),
      },
    };
  }
  if (kind === "non_board" && /wax/i.test(name)) {
    return {
      en: {
        title: clip("Ski Wax | Base Care", 60),
        description: clip("Wax for ski and snowboard base care. Smoother glide on hardpack after a clean tune.", 160),
      },
      pt_BR: {
        title: clip("Cera ski | Cuidado da base", 60),
        description: clip("Cera para manutenção de base de ski e snowboard. Melhor deslize em pista após a limpeza.", 160),
      },
      es: {
        title: clip("Cera ski | Cuidado de la base", 60),
        description: clip("Cera para mantenimiento de base de ski y snowboard. Mejor deslizamiento en pista dura.", 160),
      },
    };
  }
  const boardTitle = /snowboard/i.test(name) ? name : `${name} | Snowboard`;
  return {
    en: {
      title: clip(boardTitle, 60),
      description: clip(
        `${name}: specs, size guide, and FAQ for riders choosing length, flex, and terrain. Shop with clear product facts.`,
        160,
      ),
    },
    pt_BR: {
      title: clip(boardTitle, 60),
      description: clip(
        `${name}: specs, guia de tamanhos e FAQ para riders escolherem comprimento, flex e terreno com factos claros.`,
        160,
      ),
    },
    es: {
      title: clip(boardTitle, 60),
      description: clip(
        `${name}: specs, guía de tallas y FAQ para que elijas largo, flex y terreno con datos claros.`,
        160,
      ),
    },
  };
}

function faqFor(kind: AeoProductKind, name: string): { question: AeoLocalizedCopy; answer: AeoLocalizedCopy } {
  if (kind === "non_board") {
    return {
      question: {
        en: "How do shipping and returns work for this product?",
        pt_BR: "Como funcionam frete e devolução deste produto?",
        es: "¿Cómo funcionan el envío y la devolución de este producto?",
      },
      answer: {
        en: `${name} ships according to your market policy at checkout. Returns follow the store refund policy — keep the confirmation email and contact support if the item is unused and within the return window.`,
        pt_BR: `${name} envia conforme a política de frete do teu mercado no checkout. Devoluções seguem a política de reembolso da loja — guarda o e-mail de confirmação e fala com o suporte se o item estiver sem uso e dentro do prazo.`,
        es: `${name} se envía según la política de tu mercado en el checkout. Las devoluciones siguen la política de reembolso — guarda el email de confirmación y contacta soporte si el artículo está sin usar y dentro del plazo.`,
      },
    };
  }
  return {
    question: {
      en: "How do I pick the right length and what if I need to return it?",
      pt_BR: "Como escolho o comprimento certo e e se precisar devolver?",
      es: "¿Cómo elijo el largo correcto y qué pasa si necesito devolverla?",
    },
    answer: {
      en: `Use the ${name} size guide (length, rider weight, waist width). Prefer a shorter length for quicker turns or longer for stability. Shipping and returns follow the store policy shown at checkout; unused boards in the return window can be sent back with your order confirmation.`,
      pt_BR: `Usa o guia de tamanhos da ${name} (comprimento, peso, cintura). Prefere mais curto para virar rápido ou mais longo para estabilidade. Frete e devolução seguem a política da loja no checkout; pranchas sem uso no prazo podem voltar com a confirmação do pedido.`,
      es: `Usa la guía de tallas de ${name} (largo, peso, cintura). Prefiere más corta para giros rápidos o más larga para estabilidad. Envío y devolución siguen la política de la tienda; tablas sin usar en el plazo pueden devolverse con la confirmación del pedido.`,
    },
  };
}

function coreForNonBoard(): AeoLocalizedCopy {
  return {
    en: "Not applicable (non-board SKU)",
    pt_BR: "Não se aplica (SKU sem prancha)",
    es: "No aplica (SKU sin tabla)",
  };
}

function findingCodes(findings: AeoFinding[]): Set<string> {
  return new Set(findings.map((f) => (f.locale ? `${f.code}:${f.locale}` : f.code)));
}

function hasCode(codes: Set<string>, code: string, locale?: AeoAuditLocale): boolean {
  return locale ? codes.has(`${code}:${locale}`) : codes.has(code);
}

/**
 * Propose fills for audit gaps only. Idempotent when re-run on already-valid content.
 */
export function proposeAeoBackfill(input: AeoProductAuditInput): AeoBackfillPlan {
  const kind = classifyAeoProductKind({
    handle: input.handle,
    title: input.byLocale.en?.title ?? null,
  });
  const findings = auditProductAeo(input);
  const codes = findingCodes(findings);
  const name = displayName(input.handle, input.byLocale.en?.title);
  const plan: AeoBackfillPlan = { handle: input.handle, kind, changes: [] };

  if (findings.length === 0) return plan;

  const descTemplates = descriptionsFor(kind, input.handle, name);
  const description: Partial<Record<AeoAuditLocale, string>> = {};
  for (const locale of AEO_AUDIT_LOCALES) {
    if (hasCode(codes, "description_thin", locale)) {
      description[locale] = descTemplates[locale];
      plan.changes.push(`description[${locale}]`);
    }
  }
  if (Object.keys(description).length) plan.description = description;

  const seoTemplates = seoFor(name, kind);
  const seo: NonNullable<AeoBackfillPlan["seo"]> = {};
  for (const locale of AEO_AUDIT_LOCALES) {
    if (hasCode(codes, "seo_incomplete", locale)) {
      const slice = input.byLocale[locale];
      const title = trimText(slice?.seoTitle) || seoTemplates[locale].title;
      const descriptionSeo = trimText(slice?.seoDescription) || seoTemplates[locale].description;
      seo[locale] = { title: clip(title, 60), description: clip(descriptionSeo, 160) };
      plan.changes.push(`seo[${locale}]`);
    }
  }
  if (Object.keys(seo).length) plan.seo = seo;

  const needFaq = AEO_AUDIT_LOCALES.some((locale) => hasCode(codes, "faq_missing", locale));
  if (needFaq) {
    plan.faq = faqFor(kind, name);
    plan.changes.push("faq");
  }

  const coreTemplates = kind === "board" ? resolveBoardSeed(input.handle).core : coreForNonBoard();
  const coreMaterial: Partial<Record<AeoAuditLocale, string>> = {};
  for (const locale of AEO_AUDIT_LOCALES) {
    if (hasCode(codes, "core_material_empty", locale)) {
      coreMaterial[locale] = coreTemplates[locale];
      plan.changes.push(`core_material[${locale}]`);
    }
  }
  if (Object.keys(coreMaterial).length) plan.coreMaterial = coreMaterial;

  if (kind === "board") {
    const seed = resolveBoardSeed(input.handle);
    if (hasCode(codes, "specs_missing")) {
      plan.specs = {
        profile: seed.profile,
        flex: seed.flex,
        terrain: seed.terrain,
        riderLevel: seed.riderLevel,
      };
      plan.changes.push("specs");
    }
    if (hasCode(codes, "size_chart_invalid") || hasCode(codes, "image_only_facts")) {
      if (parseSizeChart(input.sizeChart).length === 0) {
        plan.sizeChart = seed.sizeChart;
        plan.changes.push("size_chart");
      }
    }
  } else if (plan.changes.length > 0) {
    // Publish gates require snowboard fields on all product_page records.
    const needsSpecs =
      !trimText(input.profile) ||
      input.flex == null ||
      !trimText(input.terrain) ||
      !trimText(input.riderLevel);
    if (needsSpecs) {
      plan.specs = {
        profile: AEO_NON_BOARD_PUBLISH_GATE_SPECS.profile,
        flex: AEO_NON_BOARD_PUBLISH_GATE_SPECS.flex,
        terrain: AEO_NON_BOARD_PUBLISH_GATE_SPECS.terrain,
        riderLevel: AEO_NON_BOARD_PUBLISH_GATE_SPECS.riderLevel,
      };
      plan.changes.push("specs(publish_gate)");
    }
    if (parseSizeChart(input.sizeChart).length === 0) {
      plan.sizeChart = AEO_NON_BOARD_PUBLISH_GATE_SPECS.sizeChart;
      plan.changes.push("size_chart(publish_gate)");
    }
  }

  if (hasCode(codes, "base_image_alt")) {
    plan.baseImageAlt =
      kind === "board"
        ? `${name} snowboard product photo`
        : `${name} product photo`;
    plan.changes.push("base_image.alt");
  }

  return plan;
}

export function aeoBackfillPlanIsEmpty(plan: AeoBackfillPlan): boolean {
  return plan.changes.length === 0;
}
