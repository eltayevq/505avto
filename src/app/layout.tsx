import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { BRAND_NAME } from "@/config/brand";
import { TestRejimPaneli } from "@/components/TestRejimPaneli";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: { default: `${BRAND_NAME} — avtoservis va moykalarni bron qilish`, template: `%s · ${BRAND_NAME}` },
  description:
    "Toshkentdagi tekshirilgan avtoservis, moyka va detailing joylarini taqqoslang, bo'sh vaqtni ko'ring va navbatsiz bron qiling.",
};

export const viewport: Viewport = { themeColor: "#f2f3f5" };

// Bronlar va holatlar doim yangi bo'lishi kerak
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={`${inter.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <TestRejimPaneli />
        {children}
      </body>
    </html>
  );
}
