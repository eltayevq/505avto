import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { Belgi, Karta, Yulduzlar } from "@/components/ui";
import { SharhAmallari } from "@/components/admin/AdminFormalar";
import { FiltrMaydon } from "@/components/admin/FiltrForma";
import { lahzaMatn } from "@/lib/vaqt";

export const metadata = { title: "Sharhlar" };

export default async function AdminSharhlar({ searchParams }: { searchParams: Promise<{ baho?: string; joy?: string; korinish?: string }> }) {
  const sp = await searchParams;
  const where: Prisma.SharhWhereInput = {};
  if (sp.baho === "past") where.baho = { lte: 3 };
  else if (sp.baho) where.baho = Number(sp.baho);
  if (sp.joy) where.joyId = sp.joy;
  if (sp.korinish === "yashirin") where.korinadi = false;
  const [sharhlar, joylar] = await Promise.all([
    db.sharh.findMany({ where, include: { joy: { select: { nom: true, id: true } }, bron: { select: { kod: true, id: true } } }, orderBy: { yaratilgan: "desc" }, take: 100 }),
    db.joy.findMany({ select: { id: true, nom: true }, orderBy: { nom: "asc" } }),
  ]);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Sharhlar</h1>
        <p className="text-sm text-xira">Haqiqiy bo&apos;lmagan yoki haqoratli sharhlarni yashiring. Yashirilgan sharh reytingga kirmaydi.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <FiltrMaydon
          nom="baho"
          variantlar={[{ qiymat: "", nom: "Barcha baholar" }, { qiymat: "past", nom: "Past (1–3)" }, ...[5, 4, 3, 2, 1].map((b) => ({ qiymat: String(b), nom: `${b} yulduz` }))]}
        />
        <FiltrMaydon nom="joy" variantlar={[{ qiymat: "", nom: "Barcha joylar" }, ...joylar.map((j) => ({ qiymat: j.id, nom: j.nom }))]} />
        <FiltrMaydon nom="korinish" variantlar={[{ qiymat: "", nom: "Hammasi" }, { qiymat: "yashirin", nom: "Faqat yashirilgan" }]} />
      </div>
      <div className="space-y-3">
        {sharhlar.map((s) => (
          <Karta key={s.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Yulduzlar baho={s.baho} />
                  {!s.korinadi && <Belgi rang="qizil">Yashirilgan</Belgi>}
                </div>
                <p className="mt-1 text-sm">
                  <b>{s.mijozIsm}</b> ·{" "}
                  <Link href={`/admin/joylar/${s.joy.id}`} className="hover:underline">
                    {s.joy.nom}
                  </Link>{" "}
                  · <Link href={`/admin/bronlar/${s.bron.id}`} className="text-xira hover:underline">{s.bron.kod}</Link>{" "}
                  · <span className="text-xira">{lahzaMatn(s.yaratilgan)}</span>
                </p>
              </div>
              <SharhAmallari id={s.id} korinadi={s.korinadi} />
            </div>
            <p className="mt-2 text-sm">{s.matn}</p>
            {s.hamkorJavobi && <p className="mt-2 rounded-[4px] bg-fon p-3 text-sm"><span className="text-xira">Joy javobi: </span>{s.hamkorJavobi}</p>}
          </Karta>
        ))}
        {!sharhlar.length && <p className="py-10 text-center text-sm text-xira">Sharh topilmadi</p>}
      </div>
    </div>
  );
}
