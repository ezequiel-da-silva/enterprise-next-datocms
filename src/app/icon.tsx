import { brandChromeColors } from "@/config/theme.config";
import { brandMarkLetter } from "@/lib/seo/brand-mark";
import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** Favicon gerado — letra da marca (env) + cores de `themeConfig`. */
export default function Icon() {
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
          fontSize: 20,
          fontWeight: 700,
        }}
      >
        {brandMarkLetter()}
      </div>
    ),
    { ...size },
  );
}
