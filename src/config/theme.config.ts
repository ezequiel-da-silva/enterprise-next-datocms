/**
 * Single source of truth for design tokens (colors, typography).
 * HSL channels are space-separated for Tailwind opacity: hsl(var(--token) / 0.5)
 *
 * Paleta "Autoridade Moderna e Tecnológica" (refinada: marinho real + índigo) — regra 60-30-10:
 *  - 60% superfícies: background / card / popover / muted / border / input
 *  - 30% estrutura e tipografia: foreground / secondary / muted-foreground
 *  - 10% destaque (índigo): primary / primary-hover / accent / ring — só em conversão
 *    (CTA, barra gamificada, 2x Pontos, % OFF, foco de teclado). Ver docs/UI-CHECKLIST.md.
 * Valores escritos em HEX (legível, auditável) e convertidos para canais HSL por `hexToHsl`.
 */

export type HslChannels = { h: number; s: number; l: number };
export type RgbChannels = { r: number; g: number; b: number };

const round2 = (value: number) => Math.round(value * 100) / 100;

/** `#RRGGBB` → canais HSL (2 casas): o round-trip não desvia mais que 1/255 por canal. */
export function hexToHsl(hex: string): HslChannels {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) throw new Error(`Invalid hex color: ${hex}`);
  const value = match[1]!;
  const r = parseInt(value.slice(0, 2), 16) / 255;
  const g = parseInt(value.slice(2, 4), 16) / 255;
  const b = parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) return { h: 0, s: 0, l: round2(l * 100) };
  const s = delta / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === r) h = ((g - b) / delta) % 6;
  else if (max === g) h = (b - r) / delta + 2;
  else h = (r - g) / delta + 4;
  return { h: round2(((h * 60) % 360 + 360) % 360), s: round2(s * 100), l: round2(l * 100) };
}

export const themeConfig = {
  colors: {
    light: {
      /* 60% — Branco Neve: fundo geral. */
      background: hexToHsl("#F8FAFC"),
      /* 30% — Marinho Real (azul de verdade, não "preto"): 14.04:1 sobre `background`. */
      foreground: hexToHsl("#172554"),
      /* Superfície elevada (cards, popovers, drawers). */
      card: hexToHsl("#FFFFFF"),
      cardForeground: hexToHsl("#172554"),
      popover: hexToHsl("#FFFFFF"),
      popoverForeground: hexToHsl("#172554"),
      muted: hexToHsl("#F1F5F9"),
      /* 7.24:1 sobre `background`, 6.92:1 sobre `muted` (AA sitewide; AAA sobre o fundo). */
      mutedForeground: hexToHsl("#475569"),
      border: hexToHsl("#E2E8F0"),
      input: hexToHsl("#E2E8F0"),
      /* 30% — blocos estruturais e botões secundários. */
      secondary: hexToHsl("#172554"),
      secondaryForeground: hexToHsl("#F8FAFC"),
      /* 10% — Índigo Elétrico: `primaryForeground` 6.29:1 (AA), hover #4338CA 7.90:1. Texto/ícone 6.01:1 sobre `background`. */
      primary: hexToHsl("#4F46E5"),
      primaryForeground: hexToHsl("#FFFFFF"),
      primaryHover: hexToHsl("#4338CA"),
      /* Índigo Suave: badges informativos, tiles de ícone, hover de combobox e bloco de oferta. */
      accent: hexToHsl("#E0E7FF"),
      accentForeground: hexToHsl("#312E81"),
      ring: hexToHsl("#4F46E5"),
      /* `text-destructive` em 12px: l:51 dava 4.34:1 sobre branco, abaixo de AA. */
      destructive: { h: 0, s: 72, l: 47 } satisfies HslChannels,
      destructiveForeground: { h: 0, s: 0, l: 100 } satisfies HslChannels,
    },
    dark: {
      background: hexToHsl("#0B1120"),
      foreground: hexToHsl("#F8FAFC"),
      card: hexToHsl("#0F172A"),
      cardForeground: hexToHsl("#F8FAFC"),
      popover: hexToHsl("#0F172A"),
      popoverForeground: hexToHsl("#F8FAFC"),
      muted: hexToHsl("#1E293B"),
      mutedForeground: hexToHsl("#94A3B8"),
      border: hexToHsl("#334155"),
      input: hexToHsl("#334155"),
      secondary: hexToHsl("#1E293B"),
      secondaryForeground: hexToHsl("#F8FAFC"),
      /*
       * Índigo Luminoso (#818CF8). O violeta #8B5CF6 da spec original dava 4.22:1 com `primaryForeground`
       * (< AA). #818CF8: 5.98:1 com #0F172A e 6.31:1 como texto sobre `background`.
       * O anel de foco usa o mesmo tom (≥ 3:1 de indicador de foco).
       */
      primary: hexToHsl("#818CF8"),
      primaryForeground: hexToHsl("#0F172A"),
      primaryHover: hexToHsl("#A5B4FC"),
      accent: hexToHsl("#1E1B4B"),
      accentForeground: hexToHsl("#E0E7FF"),
      ring: hexToHsl("#818CF8"),
      /* Vermelho escuro (l:31) sobre `card` dava 1.77:1 nas mensagens de erro: clareado para AA. */
      destructive: { h: 0, s: 84, l: 68 } satisfies HslChannels,
      /* Par invertido no escuro: texto navy sobre a superfície vermelha clara. */
      destructiveForeground: { h: 222, s: 47, l: 11 } satisfies HslChannels,
    },
  },
  fonts: {
    sans: {
      variable: "--font-sans",
      /** Alinhado a `globals.css` / next/font: `--font-inter` + system stack */
      fallback: "ui-sans-serif, system-ui, sans-serif",
    },
    mono: {
      variable: "--font-mono",
      /** Alinhado a `--font-roboto-mono` (layout.tsx) */
      fallback: "ui-monospace, SFMono-Regular, monospace",
    },
  },
  radii: {
    sm: "0.375rem",
    md: "0.5rem",
    lg: "0.75rem",
    full: "9999px",
  },
} as const;

export type ThemeColorScheme = keyof typeof themeConfig.colors;

export function hslToChannelsString(channels: HslChannels): string {
  return `${channels.h} ${channels.s}% ${channels.l}%`;
}

/** Optional RGB helper for non-Tailwind contexts (e.g. canvas, third-party). */
export function hslToRgbApprox(channels: HslChannels): RgbChannels {
  const { h, s, l } = channels;
  const s1 = s / 100;
  const l1 = l / 100;
  const c = (1 - Math.abs(2 * l1 - 1)) * s1;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l1 - c / 2;
  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (h < 60) {
    rp = c;
    gp = x;
  } else if (h < 120) {
    rp = x;
    gp = c;
  } else if (h < 180) {
    gp = c;
    bp = x;
  } else if (h < 240) {
    gp = x;
    bp = c;
  } else if (h < 300) {
    rp = x;
    bp = c;
  } else {
    rp = c;
    bp = x;
  }
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}

export function rgbToString(rgb: RgbChannels): string {
  return `${rgb.r} ${rgb.g} ${rgb.b}`;
}

/** HSL channels → `#RRGGBB` for meta tags, manifest, and document-level inline CSS. */
export function hslToHex(channels: HslChannels): string {
  const { r, g, b } = hslToRgbApprox(channels);
  const byte = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${byte(r)}${byte(g)}${byte(b)}`.toUpperCase();
}

/**
 * Brand chrome hex derived from {@link themeConfig} — use instead of duplicating
 * `#F8FAFC` / `#0B1120` in manifest, viewport, icons, and `global-error`.
 */
export const brandChromeColors = {
  lightBackground: hslToHex(themeConfig.colors.light.background),
  darkBackground: hslToHex(themeConfig.colors.dark.background),
  darkCard: hslToHex(themeConfig.colors.dark.card),
  darkForeground: hslToHex(themeConfig.colors.dark.foreground),
  darkMuted: hslToHex(themeConfig.colors.dark.muted),
  darkPrimary: hslToHex(themeConfig.colors.dark.primary),
  darkPrimaryForeground: hslToHex(themeConfig.colors.dark.primaryForeground),
} as const;

/**
 * Emits CSS custom properties em `html` / `html.dark`.
 * Importante: este bloco é injetado no **final do body** (layout) para ficar **depois** do
 * bundle do Tailwind (`@theme`); caso contrário as utilities `bg-background` etc. não
 * herdam as paletas corretas no modo escuro.
 *
 * `@media (prefers-color-scheme: dark)` em `html:not([data-theme])` só aplica sem cookie:
 * com cookie, o `layout.tsx` define `data-theme="light"|"dark"` no `<html>` para não
 * sobrepor a escolha do utilizador ao `prefers-color-scheme`.
 */
export function buildThemeCssVariables(): string {
  const { light, dark } = themeConfig.colors;
  const lightEntries = Object.entries(light).map(
    ([key, value]) => `--palette-${toKebab(key)}: ${hslToChannelsString(value)};`,
  );
  const darkEntries = Object.entries(dark).map(
    ([key, value]) => `--palette-${toKebab(key)}: ${hslToChannelsString(value)};`,
  );

  const radii = `--radius-sm: ${themeConfig.radii.sm};
  --radius-md: ${themeConfig.radii.md};
  --radius-lg: ${themeConfig.radii.lg};
  --radius-full: ${themeConfig.radii.full};`;

  return `html {
  color-scheme: light;
  ${lightEntries.join("\n  ")}
  ${radii}
}
html.dark,
html[data-theme="dark"] {
  color-scheme: dark;
  ${darkEntries.join("\n  ")}
}
@media (prefers-color-scheme: dark) {
  html:not([data-theme]) {
    color-scheme: dark;
    ${darkEntries.join("\n  ")}
  }
}`;
}

function toKebab(key: string): string {
  return key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}
