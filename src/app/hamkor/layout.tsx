import Link from "next/link";
import { ExternalLink, Store } from "lucide-react";
import { db } from "@/lib/db";
import { joriyFoydalanuvchi } from "@/lib/auth";
import { Belgi, tugma } from "@/components/ui";
import { PanelYopiq } from "@/components/kirish/PanelYopiq";
import { HamkorJoyTanlash } from "@/components/hamkor/HamkorJoyTanlash";
import { Logo } from "@/components/sayt/Logo";
import { HamkorMenyu } from "@/components/hamkor/HamkorMenyu";
import { DARAJA_NOMI, TUR_NOMI } from "@/lib/matnlar";
import type { Daraja, Tur } from "@/lib/turlar";

export const metadata = { title: { default: "Hamkor paneli", template: "%s · Hamkor paneli" } };

export default async function HamkorLayout({ children }: { children: React.ReactNode }) {
  const f = await joriyFoydalanuvchi();
  const joy = f.hamkorJoyId ? await db.joy.findUnique({ where: { id: f.hamkorJoyId } }) : null;

  if (!f.kirgan) {
    return (
      <PanelYopiq
        belgi={<Store size={22} />}
        sarlavha="Hamkor paneli"
        matn="Joyingizga biriktirilgan telefon raqami bilan kiring."
        kirishManzili="/kirish?qayerga=/hamkor&sabab=hamkor"
        havola={{ href: "/hamkor-bolish", matn: "Joyingizni qo'shish" }}
      />
    );
  }
  if (!joy) {
    return (
      <PanelYopiq
        belgi={<Store size={22} />}
        sarlavha="Bu raqamga joy biriktirilmagan"
        matn={`${f.telefon} raqami hech qaysi joyning hamkori emas. Joyingizni qo'shish uchun ariza qoldiring yoki admin raqamingizni joyga biriktirsin.`}
        havola={{ href: "/hamkor-bolish", matn: "Hamkor bo'lish arizasi" }}
        chiqishBor
      />
    );
  }
  // Admin istalgan joy panelini ochadi; hamkor — faqat o'z joylarini
  const tanlovJoylari = f.adminmi ? await db.joy.findMany({ select: { id: true, nom: true }, orderBy: { nom: "asc" } }) : f.hamkorJoylari;

  return (
    <div className="min-h-dvh pb-16">
      <header className="border-b border-chiziq bg-sirt">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex items-center gap-3">
              <Logo href="/hamkor" />
              <span className="h-6 w-px bg-chiziq" />
              <div>
                <p className="text-xs text-xira">Hamkor paneli · {TUR_NOMI[joy.tur as Tur]}</p>
                <p className="font-semibold leading-tight">{joy.nom}</p>
              </div>
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              {tanlovJoylari.length > 1 && <HamkorJoyTanlash joylar={tanlovJoylari} tanlangan={joy.id} />}
              <Belgi rang="kok">{DARAJA_NOMI[joy.bronDarajasi as Daraja]}</Belgi>
              {!joy.faol && <Belgi rang="qizil">Saytda ko&apos;rinmaydi</Belgi>}
              <Link href={`/joylar/${joy.slug}`} className={tugma("ikkilamchi", "sm")}>
                <ExternalLink size={14} /> Saytda
              </Link>
            </div>
          </div>
          <HamkorMenyu />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-6">{children}</main>
    </div>
  );
}
