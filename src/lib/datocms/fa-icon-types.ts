/**
 * Payload típico do plugin Font Awesome no DatoCMS (sem dependência de React).
 * Quando o plugin / seed grava o path SVG em `icon`, o cliente renderiza sem
 * `import()` dinâmico dos packs FA (quebrado no Turbopack / deep import).
 */
export type DatoFontAwesomeIconJson = {
  prefix?: string;
  iconName?: string;
  /**
   * IconDefinition.icon — `[width, height, ligatures, unicode, svgPathData]`.
   * Presente no JSON do plugin e nos seeds (`setup-home-landing`).
   */
  icon?: unknown;
};
