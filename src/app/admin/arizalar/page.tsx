import Link from "next/link";
import { Phone, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { BoshHolat, Karta, tugma } from "@/components/ui";
import { ArizaHolatTanlash } from "@/components/admin/ArizaAmallari";
import { TUR_NOMI } from "@/lib/matnlar";
import type { Tur } from "@/lib/turlar";
import { ARIZA_HOLAT_NOMI, type ArizaHolati } from "@/lib/ariza";
import { cn } from "@/lib/cn";

export const metadata = { title: "Hamkor arizalari" };

const FILTRLAR = [
  { k: "ochiq", nom: "Ko'rib chiqilmagan" },
  { k: "hammasi", nom: "Hammasi" },
];

export default async function Arizalar({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f = "ochiq" } = await searchParams;
  const arizalar = await db.hamkorAriza.findMany({
    where: f === "hammasi" ? {} : { holat: { in: ["YANGI", "BOGLANILDI"] } },
    orderBy: { yaratilgan: "desc" },
    take: 200,
  });
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-medium tracking-tight">Hamkor arizalari</h1>
        <p className="mt-1 text-sm text-xira">«Hamkor bo&apos;lish» sahifasidan kelgan arizalar. Qo&apos;ng&apos;iroq qiling, so&apos;ng arizadan joy yarating.</p>
      </div>
      <div className="flex gap-2">
        {FILTRLAR.map((x) => (
          <Link key={x.k} href={`/admin/arizalar?f=${x.k}`} className={cn("rounded-full px-4 py-2 text-sm", f === x.k ? "bg-siyoh text-white" : "bg-sirt text-xira")}>
            {x.nom}
          </Link>
        ))}
      </div>
      {arizalar.length === 0 ? (
        <BoshHolat belgi={<Plus size={32} />} sarlavha="Ariza yo'q" matn="Yangi arizalar shu yerda paydo bo'ladi." />
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {arizalar.map((a) => (
            <Karta key={a.id} className="min-w-0 space-y-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-lg font-medium">{a.joyNomi}</p>
                  <p className="text-sm text-xira">
                    {TUR_NOMI[a.tur as Tur]} · {a.tuman} · {a.manzil}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-xira">{a.yaratilgan.toLocaleDateString("uz-UZ", { timeZone: "Asia/Tashkent" })}</span>
              </div>
              <p className="text-[15px]">
                {a.ism} ·{" "}
                <a href={`tel:${a.telefon.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 underline">
                  <Phone size={13} /> {a.telefon}
                </a>
              </p>
              {a.izoh && <p className="rounded-xl bg-fon p-3 text-sm text-xira">{a.izoh}</p>}
              <div className="flex flex-wrap items-center gap-2">
                <ArizaHolatTanlash id={a.id} holat={a.holat} />
                {a.joyId ? (
                  <Link href={`/admin/joylar/${a.joyId}`} className={tugma("ikkilamchi", "sm")}>
                    Joyni ochish
                  </Link>
                ) : (
                  a.holat !== "RAD" && (
                    <Link href={`/admin/joylar/yangi?ariza=${a.id}`} className={tugma("asosiy", "sm")}>
                      <Plus size={14} /> Arizadan joy yaratish
                    </Link>
                  )
                )}
                <span className="ml-auto text-xs text-xira">{ARIZA_HOLAT_NOMI[a.holat as ArizaHolati]}</span>
              </div>
            </Karta>
          ))}
        </div>
      )}
    </div>
  );
}
