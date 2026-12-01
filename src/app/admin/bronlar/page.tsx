import { muddatiOtganlarniYop } from "@/lib/sorovlar/bronlar";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { AlertTriangle } from "lucide-react";
import { db } from "@/lib/db";
import { Karta, HolatBelgisi, tugma } from "@/components/ui";
import { FiltrMaydon } from "@/components/admin/FiltrForma";
import { HOLAT_NOMI } from "@/lib/matnlar";
import { HOLATLAR, isHolat } from "@/lib/turlar";
import { lahzaMatn, sanaMatn } from "@/lib/vaqt";

export const metadata = { title: "Bronlar" };
const SAHIFA = 40;

type SP = { holat?: string; joy?: string; dan?: string; gacha?: string; q?: string; sahifa?: string };

export default async function AdminBronlar({ searchParams }: { searchParams: Promise<SP> }) {
  await muddatiOtganlarniYop();
  const sp = await searchParams;
  const sahifa = Math.max(1, Number(sp.sahifa) || 1);
  const where: Prisma.BronWhereInput = {};
  if (sp.holat === "kechikkan") Object.assign(where, { holat: "KUTILMOQDA", javobMuddati: { lt: new Date() } });
  else if (isHolat(sp.holat)) where.holat = sp.holat;
  if (sp.joy) where.joyId = sp.joy;
  if (sp.dan || sp.gacha) where.sana = { ...(sp.dan ? { gte: sp.dan } : {}), ...(sp.gacha ? { lte: sp.gacha } : {}) };
  if (sp.q) where.OR = [{ kod: { contains: sp.q.toUpperCase() } }, { mijozTelefon: { contains: sp.q } }, { mijozIsm: { contains: sp.q, mode: "insensitive" } }];

  const [bronlar, jami, joylar] = await Promise.all([
    db.bron.findMany({
      where,
      include: { joy: { select: { nom: true } }, xizmat: { select: { nom: true } } },
      orderBy: { yaratilgan: "desc" },
      skip: (sahifa - 1) * SAHIFA,
      take: SAHIFA,
    }),
    db.bron.count({ where }),
    db.joy.findMany({ select: { id: true, nom: true }, orderBy: { nom: "asc" } }),
  ]);
  const sahifalar = Math.max(1, Math.ceil(jami / SAHIFA));
  const havola = (n: number) => {
    const p = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
    p.set("sahifa", String(n));
    return `/admin/bronlar?${p}`;
  };
  const hozir = new Date();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-medium tracking-tight">Bronlar</h1>
        <p className="text-sm text-xira">{jami} ta bron topildi</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <FiltrMaydon nom="q" tur="text" placeholder="Kod, telefon yoki ism" className="w-56" />
        <FiltrMaydon
          nom="holat"
          variantlar={[{ qiymat: "", nom: "Barcha holatlar" }, { qiymat: "kechikkan", nom: "⚠ Javobi kechikkan" }, ...HOLATLAR.map((h) => ({ qiymat: h, nom: HOLAT_NOMI[h] }))]}
        />
        <FiltrMaydon nom="joy" variantlar={[{ qiymat: "", nom: "Barcha joylar" }, ...joylar.map((j) => ({ qiymat: j.id, nom: j.nom }))]} className="max-w-56" />
        <FiltrMaydon nom="dan" tur="date" className="w-40" />
        <FiltrMaydon nom="gacha" tur="date" className="w-40" />
        {Object.values(sp).some(Boolean) && (
          <Link href="/admin/bronlar" className={tugma("shaffof", "sm", "h-10")}>
            Tozalash
          </Link>
        )}
      </div>

      <Karta className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-sm">
          <thead className="text-left text-xs text-xira">
            <tr className="border-b border-chiziq">
              <th className="px-5 py-3 font-medium">Kod</th>
              <th className="px-3 py-3 font-medium">Joy va xizmat</th>
              <th className="px-3 py-3 font-medium">Bron vaqti</th>
              <th className="px-3 py-3 font-medium">Mijoz</th>
              <th className="px-3 py-3 font-medium">Yaratilgan</th>
              <th className="px-5 py-3 text-right font-medium">Holat</th>
            </tr>
          </thead>
          <tbody>
            {bronlar.map((b) => {
              const kech = b.holat === "KUTILMOQDA" && b.javobMuddati && b.javobMuddati < hozir;
              return (
                <tr key={b.id} className="border-b border-chiziq last:border-0 hover:bg-fon/50">
                  <td className="px-5 py-3">
                    <Link href={`/admin/bronlar/${b.id}`} className="font-medium hover:underline">
                      {b.kod}
                    </Link>
                  </td>
                  <td className="px-3 py-3">
                    <p>{b.joy.nom}</p>
                    <p className="text-xs text-xira">{b.xizmat.nom}</p>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {sanaMatn(b.sana, false)}, {b.vaqt}
                  </td>
                  <td className="px-3 py-3">
                    <p>{b.mijozIsm}</p>
                    <p className="text-xs text-xira">{b.mijozTelefon}</p>
                  </td>
                  <td className="px-3 py-3 text-xs text-xira whitespace-nowrap">{lahzaMatn(b.yaratilgan)}</td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {kech && <AlertTriangle size={14} className="text-qizil" aria-label="Javob kechikdi" />}
                      <HolatBelgisi holat={b.holat} />
                    </div>
                  </td>
                </tr>
              );
            })}
            {!bronlar.length && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-xira">
                  Bron topilmadi
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Karta>
      {sahifalar > 1 && (
        <div className="flex items-center justify-center gap-2 text-sm">
          {sahifa > 1 && <Link href={havola(sahifa - 1)} className={tugma("ikkilamchi", "sm")}>← Oldingi</Link>}
          <span className="text-xira">
            {sahifa} / {sahifalar}
          </span>
          {sahifa < sahifalar && <Link href={havola(sahifa + 1)} className={tugma("ikkilamchi", "sm")}>Keyingi →</Link>}
        </div>
      )}
    </div>
  );
}
