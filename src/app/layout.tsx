import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { BRAND_NAME } from "@/config/brand";
import { TestRejimPaneli } from "@/components/TestRejimPaneli";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin", "latin-ext"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: { default: `${BRAND_NAME} — avtoservis va moykalarni bron qilish`, template: `%s · ${BRAND_NAME}` },
  description:
    "Toshkentdagi tekshirilgan avtoservis, moyka va detailing joylarini taqqoslang, bo'sh vaqtni ko'ring va navbatsiz bron qiling.",
};

export const viewport: Viewport = { themeColor: "#1a1a1a" };

// Bronlar va holatlar doim yangi bo'lishi kerak
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={`${archivo.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <TestRejimPaneli />
        {children}
      </body>
    </html>
  );
}
