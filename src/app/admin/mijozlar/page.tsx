import Link from "next/link";
import { db } from "@/lib/db";
import { Karta } from "@/components/ui";
import { lahzaMatn } from "@/lib/vaqt";

export const metadata = { title: "Mijozlar" };

export default async function AdminMijozlar({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const bronlar = await db.bron.findMany({
    select: { mijozTelefon: true, mijozIsm: true, holat: true, yaratilgan: true, mashina: true },
    orderBy: { yaratilgan: "desc" },
  });
  const map = new Map<string, { telefon: string; ism: string; mashina: string; jami: number; yakun: number; bekor: number; kelmadi: number; oxirgi: Date }>();
  for (const b of bronlar) {
    const m = map.get(b.mijozTelefon) ?? { telefon: b.mijozTelefon, ism: b.mijozIsm, mashina: b.mashina, jami: 0, yakun: 0, bekor: 0, kelmadi: 0, oxirgi: b.yaratilgan };
    m.jami++;
    if (b.holat === "YAKUNLANDI") m.yakun++;
    if (b.holat === "BEKOR_QILINDI") m.bekor++;
    if (b.holat === "KELMADI") m.kelmadi++;
    map.set(b.mijozTelefon, m);
  }
  const mijozlar = [...map.values()]
    .filter((m) => !q || `${m.ism} ${m.telefon}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.jami - a.jami || b.oxirgi.getTime() - a.oxirgi.getTime());
  const qaytgan = [...map.values()].filter((m) => m.yakun >= 2).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Mijozlar</h1>
          <p className="text-sm text-xira">
            {map.size} ta mijoz (telefon raqami bo&apos;yicha) · {qaytgan} tasi 2+ marta xizmat olgan
          </p>
        </div>
        <form>
          <input name="q" defaultValue={q} placeholder="Ism yoki telefon" className="h-10 w-56 rounded-[4px] bg-sirt px-4 text-sm shadow-karta outline-none" />
        </form>
      </div>
      <Karta className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-left text-xs text-xira">
            <tr className="border-b border-chiziq">
              <th className="px-5 py-3 font-medium">Mijoz</th>
              <th className="px-3 py-3 font-medium">Mashina</th>
              <th className="px-3 py-3 text-right font-medium">Bronlar</th>
              <th className="px-3 py-3 text-right font-medium">Yakunlangan</th>
              <th className="px-3 py-3 text-right font-medium">Bekor</th>
              <th className="px-3 py-3 text-right font-medium">Kelmagan</th>
              <th className="px-5 py-3 font-medium">Oxirgi bron</th>
            </tr>
          </thead>
          <tbody>
            {mijozlar.slice(0, 200).map((m) => (
              <tr key={m.telefon} className="border-b border-chiziq last:border-0 hover:bg-fon/50">
                <td className="px-5 py-3">
                  <Link href={`/admin/bronlar?q=${encodeURIComponent(m.telefon)}`} className="font-medium hover:underline">
                    {m.ism}
                  </Link>
                  <p className="text-xs text-xira">{m.telefon}</p>
                </td>
                <td className="px-3 py-3 text-xira">{m.mashina}</td>
                <td className="px-3 py-3 text-right tabular-nums">{m.jami}</td>
                <td className="px-3 py-3 text-right tabular-nums">{m.yakun}</td>
                <td className="px-3 py-3 text-right tabular-nums">{m.bekor}</td>
                <td className={`px-3 py-3 text-right tabular-nums ${m.kelmadi ? "text-qizil" : ""}`}>{m.kelmadi}</td>
                <td className="px-5 py-3 text-xs text-xira">{lahzaMatn(m.oxirgi)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Karta>
    </div>
  );
}
