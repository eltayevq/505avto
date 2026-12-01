import { muddatiOtganlarniYop } from "@/lib/sorovlar/bronlar";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { CalendarX2 } from "lucide-react";
import { db } from "@/lib/db";
import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { BRON_INCLUDE, hamkorBronT } from "@/lib/sorovlar/bronlar";
import { BoshHolat } from "@/components/ui";
import { HamkorBronKartasi } from "@/components/hamkor/HamkorBronKartasi";
import { SanaFiltr } from "@/components/hamkor/SanaFiltr";
import { sanaMatn, toshkentHozir } from "@/lib/vaqt";
import { cn } from "@/lib/cn";

export const metadata = { title: "Bronlar" };

const TABLAR = [
  { k: "kelgusi", nom: "Kelgusi" },
  { k: "yangi", nom: "Yangi so'rovlar" },
  { k: "tasdiqlangan", nom: "Tasdiqlangan" },
  { k: "yakunlangan", nom: "Yakunlangan" },
  { k: "bekor", nom: "Bekor / rad" },
  { k: "hammasi", nom: "Hammasi" },
];

export default async function HamkorBronlar({ searchParams }: { searchParams: Promise<{ tab?: string; sana?: string }> }) {
  await muddatiOtganlarniYop();
  const sp = await searchParams;
  const tab = TABLAR.some((t) => t.k === sp.tab) ? sp.tab! : "kelgusi";
  const f = await joriyFoydalanuvchi();
  const bugun = toshkentHozir().sana;

  const where: Prisma.BronWhereInput = { joyId: f.hamkorJoyId! };
  if (tab === "kelgusi") Object.assign(where, { sana: { gte: bugun }, holat: { in: ["KUTILMOQDA", "VAQT_TAKLIF_QILINDI", "TASDIQLANDI", "JARAYONDA"] } });
  if (tab === "yangi") where.holat = { in: ["KUTILMOQDA", "VAQT_TAKLIF_QILINDI"] };
  if (tab === "tasdiqlangan") where.holat = { in: ["TASDIQLANDI", "JARAYONDA"] };
  if (tab === "yakunlangan") where.holat = "YAKUNLANDI";
  if (tab === "bekor") where.holat = { in: ["BEKOR_QILINDI", "RAD_ETILDI", "KELMADI"] };
  if (sp.sana) where.sana = sp.sana;

  const kelgusiTartib = tab === "kelgusi" || tab === "yangi" || tab === "tasdiqlangan";
  const bronlar = await db.bron.findMany({
    where,
    include: BRON_INCLUDE,
    orderBy: kelgusiTartib ? [{ sana: "asc" }, { vaqt: "asc" }] : [{ sana: "desc" }, { vaqt: "desc" }],
    take: 100,
  });

  const guruhlar = new Map<string, typeof bronlar>();
  for (const b of bronlar) guruhlar.set(b.sana, [...(guruhlar.get(b.sana) ?? []), b]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-medium tracking-tight">Bronlar</h1>
        <SanaFiltr qiymat={sp.sana ?? ""} />
      </div>
      <div className="scroll-yashirin -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {TABLAR.map((t) => (
          <Link
            key={t.k}
            href={`/hamkor/bronlar?tab=${t.k}${sp.sana ? `&sana=${sp.sana}` : ""}`}
            className={cn(
              "h-9 shrink-0 rounded-xl px-4 text-sm leading-9 transition",
              tab === t.k ? "bg-siyoh text-white" : "bg-sirt text-xira hover:text-siyoh",
            )}
          >
            {t.nom}
          </Link>
        ))}
      </div>

      <div className="mt-6 space-y-8">
        {bronlar.length === 0 ? (
          <BoshHolat belgi={<CalendarX2 size={32} />} sarlavha="Bron topilmadi" />
        ) : (
          [...guruhlar.entries()].map(([sana, ro]) => (
            <section key={sana}>
              <p className="mb-3 text-sm font-semibold text-xira">
                {sanaMatn(sana)} · {ro.length} ta
              </p>
              <div className="space-y-3">
                {ro.map((b) => (
                  <HamkorBronKartasi key={b.id} bron={hamkorBronT(b)} bugun={bugun} />
                ))}
              </div>
            </section>
          ))
        )}
        {bronlar.length === 100 && <p className="text-center text-sm text-xira">Birinchi 100 ta bron ko&apos;rsatildi. Sana bo&apos;yicha filtrlang.</p>}
      </div>
    </div>
  );
}
