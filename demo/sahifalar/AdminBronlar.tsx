import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { toliq } from "../sorovlar";
import { useOmbor } from "../store";
import { Karta, HolatBelgisi, tugma } from "@/components/ui";
import { FiltrMaydon } from "@/components/admin/FiltrForma";
import { HOLAT_NOMI } from "@/lib/matnlar";
import { HOLATLAR, isHolat } from "@/lib/turlar";
import { lahzaMatn, sanaMatn } from "@/lib/vaqt";

const SAHIFA = 40;

type SP = { holat?: string; joy?: string; dan?: string; gacha?: string; q?: string; sahifa?: string };

export function AdminBronlar({ sp }: { sp: SP }) {
  const o = useOmbor();
  const sahifa = Math.max(1, Number(sp.sahifa) || 1);
  const hozirD = new Date();
  const q = (sp.q ?? "").toLowerCase();
  const mos = o.bronlar
    .filter((b) => (sp.holat === "kechikkan" ? b.holat === "KUTILMOQDA" && !!b.javobMuddati && b.javobMuddati < hozirD : !isHolat(sp.holat) || b.holat === sp.holat))
    .filter((b) => !sp.joy || b.joyId === sp.joy)
    .filter((b) => (!sp.dan || b.sana >= sp.dan) && (!sp.gacha || b.sana <= sp.gacha))
    .filter((b) => !q || b.kod.toLowerCase().includes(q) || b.mijozTelefon.includes(sp.q!) || b.mijozIsm.toLowerCase().includes(q))
    .sort((a, b) => +b.yaratilgan - +a.yaratilgan);
  const jami = mos.length;
  const bronlar = mos.slice((sahifa - 1) * SAHIFA, sahifa * SAHIFA).map(toliq);
  const joylar = [...o.joylar].sort((a, b) => a.nom.localeCompare(b.nom));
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
        <h1 className="text-3xl font-semibold tracking-tight">Bronlar</h1>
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
