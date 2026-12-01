import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { HolatBelgisi, Karta, MalumotQator, tugma, Yulduzlar } from "@/components/ui";
import { BronTahrirFormasi, HolatOrnatish, OchirishTugmasi } from "@/components/admin/AdminFormalar";
import { HOLAT_NOMI, KIM_NOMI } from "@/lib/matnlar";
import type { Holat, Kim } from "@/lib/turlar";
import { lahzaMatn, sanaMatn } from "@/lib/vaqt";
import { narxOraligi } from "@/lib/format";

export const metadata = { title: "Bron" };

export default async function AdminBron({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await db.bron.findUnique({
    where: { id },
    include: { joy: true, xizmat: true, resurs: true, tarix: { orderBy: { vaqt: "desc" } }, sharh: true },
  });
  if (!b) notFound();
  const javobDaq = b.javobBerilgan ? Math.round((b.javobBerilgan.getTime() - b.yaratilgan.getTime()) / 60000) : null;

  return (
    <div className="space-y-5">
      <Link href="/admin/bronlar" className="inline-flex items-center gap-1.5 text-sm text-xira hover:text-siyoh">
        <ArrowLeft size={16} /> Bronlar
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">{b.kod}</h1>
          <HolatBelgisi holat={b.holat} className="px-3 py-1 text-sm" />
        </div>
        <Link href={`/bron/${b.kod}`} className={tugma("ikkilamchi", "sm")}>
          <ExternalLink size={14} /> Mijoz sahifasi
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_400px]">
        <div className="space-y-4">
          <Karta className="p-5">
            <p className="mb-4 font-semibold">Bron ma&apos;lumotlari</p>
            <BronTahrirFormasi bron={b} />
          </Karta>
          <Karta className="p-5">
            <p className="mb-4 font-semibold">Holat tarixi</p>
            <ol className="space-y-3">
              {b.tarix.map((t) => (
                <li key={t.id} className="flex gap-3 text-sm">
                  <span className="w-32 shrink-0 text-xs text-xira">{lahzaMatn(t.vaqt)}</span>
                  <div>
                    <p className="font-medium">{HOLAT_NOMI[t.holat as Holat] ?? t.holat}</p>
                    <p className="text-xira">
                      {KIM_NOMI[t.kim as Kim] ?? t.kim}
                      {t.izoh && ` · ${t.izoh}`}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Karta>
        </div>
        <div className="space-y-4">
          <Karta className="px-5 py-3">
            <MalumotQator nom="Joy">
              <Link href={`/admin/joylar/${b.joyId}`} className="hover:underline">
                {b.joy.nom}
              </Link>
            </MalumotQator>
            <MalumotQator nom="Xizmat">{b.xizmat.nom}</MalumotQator>
            <MalumotQator nom="Narx">{narxOraligi(b.xizmat.narxDan, b.xizmat.narxGacha)}</MalumotQator>
            <MalumotQator nom="Vaqt">
              {sanaMatn(b.sana)}, {b.vaqt}–{b.tugashVaqti}
            </MalumotQator>
            {b.resurs && <MalumotQator nom="Boks">{b.resurs.nom}</MalumotQator>}
            <MalumotQator nom="Turi">{b.darhol ? "Darhol tasdiqlangan" : "So'rov orqali"}</MalumotQator>
            <MalumotQator nom="Yaratilgan">{lahzaMatn(b.yaratilgan)}</MalumotQator>
            {!b.darhol && <MalumotQator nom="Hamkor javobi">{javobDaq != null ? `${javobDaq} daqiqada` : "Hali yo'q"}</MalumotQator>}
            {b.hamkorIzohi && <MalumotQator nom="Hamkor izohi">{b.hamkorIzohi}</MalumotQator>}
          </Karta>
          <Karta className="p-5">
            <p className="font-semibold">Holatni qo&apos;lda o&apos;zgartirish</p>
            <p className="mb-3 text-sm text-xira">Admin istalgan holatni o&apos;rnata oladi. Tarixga yoziladi.</p>
            <HolatOrnatish key={b.holat} bronId={b.id} holat={b.holat} />
          </Karta>
          {b.sharh && (
            <Karta className="p-5">
              <p className="mb-2 font-semibold">Mijoz sharhi</p>
              <Yulduzlar baho={b.sharh.baho} />
              <p className="mt-1 text-sm">{b.sharh.matn}</p>
            </Karta>
          )}
          <Karta className="border border-qizil/20 p-5">
            <p className="mb-3 text-sm text-xira">Test yoki xato bronni butunlay o&apos;chirish (statistikadan ham yo&apos;qoladi).</p>
            <OchirishTugmasi turi="bron" id={b.id} matn="Bronni o'chirish" />
          </Karta>
        </div>
      </div>
    </div>
  );
}
