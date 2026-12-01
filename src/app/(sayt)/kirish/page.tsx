import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { joriyFoydalanuvchi } from "@/lib/auth";
import { KirishFormasi } from "@/components/kirish/KirishFormasi";

export const metadata: Metadata = { title: "Kirish", robots: { index: false } };

const SABABLAR: Record<string, string> = {
  bron: "Bron qilish uchun telefon raqamingizni tasdiqlang — joy siz bilan shu raqam orqali bog'lanadi.",
  hamkor: "Hamkor paneliga joyingizga biriktirilgan raqam bilan kiring.",
  admin: "Admin paneliga admin raqami bilan kiring.",
};

export default async function Kirish({ searchParams }: { searchParams: Promise<{ qayerga?: string; sabab?: string }> }) {
  const sp = await searchParams;
  const qayerga = sp.qayerga?.startsWith("/") && !sp.qayerga.startsWith("//") ? sp.qayerga : "/profil";
  const f = await joriyFoydalanuvchi();
  if (f.kirgan) redirect(qayerga);
  return (
    <div className="mx-auto max-w-md px-4 pt-8 md:pt-16">
      <h1 className="text-[34px] font-medium leading-tight tracking-tight">Kirish</h1>
      <p className="mt-1 text-[15px] text-xira">Telefon raqamingiz orqali — ro&apos;yxatdan o&apos;tish shart emas.</p>
      <div className="mt-8">
        <KirishFormasi qayerga={qayerga} sabab={sp.sabab ? SABABLAR[sp.sabab] : undefined} />
      </div>
      <p className="mt-10 text-center text-xs text-xira">
        Kirish orqali <Link href="/shartlar" className="underline">foydalanish shartlari</Link> va{" "}
        <Link href="/maxfiylik" className="underline">maxfiylik siyosati</Link>ga rozilik bildirasiz.
      </p>
    </div>
  );
}
