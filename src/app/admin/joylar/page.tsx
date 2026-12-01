import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { joylarStatistikasi } from "@/lib/sorovlar/statistika";
import { Belgi, Karta, Reyting, tugma } from "@/components/ui";
import { JoyBelgiTugmasi } from "@/components/admin/AdminFormalar";
import { DARAJA_NOMI, TUR_NOMI } from "@/lib/matnlar";
import type { Daraja, Tur } from "@/lib/turlar";

export const metadata = { title: "Joylar" };

export default async function AdminJoylar({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const hammasi = await joylarStatistikasi(30);
  const joylar = hammasi
    .filter((j) => !q || `${j.nom} ${j.tuman}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.nom.localeCompare(b.nom));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Joylar</h1>
          <p className="text-sm text-xira">
            {hammasi.length} ta joy · {hammasi.filter((j) => j.faol).length} tasi faol · ko&apos;rishlar oxirgi 30 kun
          </p>
        </div>
        <div className="flex gap-2">
          <form className="flex items-center gap-2 rounded-[4px] bg-sirt px-3 shadow-karta">
            <Search size={16} className="text-xira" />
            <input name="q" defaultValue={q} placeholder="Qidirish" className="h-10 w-40 bg-transparent text-sm outline-none" />
          </form>
          <Link href="/admin/joylar/yangi" className={tugma("asosiy")}>
            <Plus size={16} /> Yangi joy
          </Link>
        </div>
      </div>

      <Karta className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="text-left text-xs text-xira">
            <tr className="border-b border-chiziq">
              <th className="px-5 py-3 font-medium">Joy</th>
              <th className="px-3 py-3 font-medium">Bron darajasi</th>
              <th className="px-3 py-3 text-right font-medium">Ko&apos;rishlar</th>
              <th className="px-3 py-3 text-right font-medium">Bronlar</th>
              <th className="px-3 py-3 text-right font-medium">Reyting</th>
              <th className="px-3 py-3 text-center font-medium">Faol</th>
              <th className="px-5 py-3 text-center font-medium">Tekshirilgan</th>
            </tr>
          </thead>
          <tbody>
            {joylar.map((j) => (
              <tr key={j.id} className="border-b border-chiziq last:border-0 hover:bg-fon/50">
                <td className="px-5 py-3">
                  <Link href={`/admin/joylar/${j.id}`} className="font-medium hover:underline">
                    {j.nom}
                  </Link>
                  <p className="text-xs text-xira">
                    {TUR_NOMI[j.tur as Tur]} · {j.tuman}
                  </p>
                </td>
                <td className="px-3 py-3">
                  <Belgi rang={j.bronDarajasi === "SOROV" ? "sariq" : "yashil"}>{DARAJA_NOMI[j.bronDarajasi as Daraja]}</Belgi>
                </td>
                <td className="px-3 py-3 text-right tabular-nums">{j.korishlar}</td>
                <td className="px-3 py-3 text-right tabular-nums">{j.bronlar}</td>
                <td className="px-3 py-3 text-right">
                  <Reyting ortacha={j.reyting.ortacha} soni={j.reyting.soni} />
                </td>
                <td className="px-3 py-3 text-center">
                  <JoyBelgiTugmasi id={j.id} maydon="faol" qiymat={j.faol} nom={`${j.nom}: faol`} />
                </td>
                <td className="px-5 py-3 text-center">
                  <JoyBelgiTugmasi id={j.id} maydon="tekshirilgan" qiymat={j.tekshirilgan} nom={`${j.nom}: tekshirilgan`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Karta>
    </div>
  );
}
