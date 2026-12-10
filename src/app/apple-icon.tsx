import { brandChromeColors } from "@/config/theme.config";
import { brandMarkLetter } from "@/lib/seo/brand-mark";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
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
          fontSize: 96,
          fontWeight: 700,
          borderRadius: 36,
        }}
      >
        {brandMarkLetter()}
      </div>
    ),
    { ...size },
  );
}
