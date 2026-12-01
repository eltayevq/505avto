import Link from "next/link";
import { CalendarX2 } from "lucide-react";
import { useFoydalanuvchi } from "../foydalanuvchi";
import { hamkorBronT, toliq } from "../sorovlar";
import { useOmbor } from "../store";
import { BoshHolat } from "@/components/ui";
import { HamkorBronKartasi } from "@/components/hamkor/HamkorBronKartasi";
import { SanaFiltr } from "@/components/hamkor/SanaFiltr";
import { sanaMatn, toshkentHozir } from "@/lib/vaqt";
import { cn } from "@/lib/cn";

const TABLAR = [
  { k: "kelgusi", nom: "Kelgusi" },
  { k: "yangi", nom: "Yangi so'rovlar" },
  { k: "tasdiqlangan", nom: "Tasdiqlangan" },
  { k: "yakunlangan", nom: "Yakunlangan" },
  { k: "bekor", nom: "Bekor / rad" },
  { k: "hammasi", nom: "Hammasi" },
];

export function HamkorBronlar({ sp }: { sp: { tab?: string; sana?: string } }) {
  const o = useOmbor();
  const tab = TABLAR.some((t) => t.k === sp.tab) ? sp.tab! : "kelgusi";
  const f = useFoydalanuvchi();
  const bugun = toshkentHozir().sana;
  const holatda = (ro: string[]) => (b: { holat: string }) => ro.includes(b.holat);
  let ro = o.bronlar.filter((b) => b.joyId === f.hamkorJoyId);
  if (tab === "kelgusi") ro = ro.filter((b) => b.sana >= bugun).filter(holatda(["KUTILMOQDA", "VAQT_TAKLIF_QILINDI", "TASDIQLANDI", "JARAYONDA"]));
  if (tab === "yangi") ro = ro.filter(holatda(["KUTILMOQDA", "VAQT_TAKLIF_QILINDI"]));
  if (tab === "tasdiqlangan") ro = ro.filter(holatda(["TASDIQLANDI", "JARAYONDA"]));
  if (tab === "yakunlangan") ro = ro.filter(holatda(["YAKUNLANDI"]));
  if (tab === "bekor") ro = ro.filter(holatda(["BEKOR_QILINDI", "RAD_ETILDI", "KELMADI"]));
  if (sp.sana) ro = ro.filter((b) => b.sana === sp.sana);
  const kelgusiTartib = tab === "kelgusi" || tab === "yangi" || tab === "tasdiqlangan";
  const bronlar = ro
    .sort((a, b) => (kelgusiTartib ? 1 : -1) * (a.sana + a.vaqt).localeCompare(b.sana + b.vaqt))
    .slice(0, 100)
    .map(toliq);

  const guruhlar = new Map<string, typeof bronlar>();
  for (const b of bronlar) guruhlar.set(b.sana, [...(guruhlar.get(b.sana) ?? []), b]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Bronlar</h1>
        <SanaFiltr qiymat={sp.sana ?? ""} />
      </div>
      <div className="scroll-yashirin -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {TABLAR.map((t) => (
          <Link
            key={t.k}
            href={`/hamkor/bronlar?tab=${t.k}${sp.sana ? `&sana=${sp.sana}` : ""}`}
            className={cn(
              "h-9 shrink-0 rounded-[4px] px-4 text-sm font-medium leading-9 transition",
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
