import { brandChromeColors } from "@/config/theme.config";
import { brandMarkLetter } from "@/lib/seo/brand-mark";
import { ImageResponse } from "next/og";

export const PWA_ICON_SIZES = [192, 512] as const;
export type PwaIconSize = (typeof PWA_ICON_SIZES)[number];

export function isPwaIconSize(value: string): value is `${PwaIconSize}` {
  return (PWA_ICON_SIZES as readonly number[]).includes(Number(value));
}

/**
 * Square brand mark for installable PWA icons.
 * Maskable-safe: mark sits in the center ~60% so Android safe-zone crop keeps it.
 */
export function pwaBrandIconResponse(size: PwaIconSize): ImageResponse {
  const fontSize = Math.round(size * 0.42);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: brandChromeColors.darkCard,
          color: brandChromeColors.darkForeground,
          fontSize,
          fontWeight: 700,
        }}
      >
        {brandMarkLetter()}
      </div>
    ),
    { width: size, height: size },
  );
}