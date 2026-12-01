import { ImageResponse } from "next/og";
import { BRAND_NAME } from "@/config/brand";

export const alt = `${BRAND_NAME} — avtoservis va moykalarni bron qilish`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgRasm() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffffff", padding: 80, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: "#111", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 700 }}>505</div>
          <div style={{ fontSize: 40, fontWeight: 600, color: "#111" }}>{BRAND_NAME}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 600, color: "#111", lineHeight: 1.05 }}>Servis va moyka</div>
          <div style={{ fontSize: 84, fontWeight: 600, color: "#8b8b90", lineHeight: 1.05 }}>navbatsiz</div>
        </div>
        <div style={{ fontSize: 30, color: "#8b8b90" }}>Toshkent · bo&apos;sh vaqtni ko&apos;ring va bron qiling</div>
      </div>
    ),
    size,
  );
}
