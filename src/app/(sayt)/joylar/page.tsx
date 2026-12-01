import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpDown, MapPin, Search, SearchX, Zap } from "lucide-react";
import { BoshHolat, tugma } from "@/components/ui";
import { JoyKartasi } from "@/components/sayt/JoyKartasi";
import { FiltrSelect } from "@/components/sayt/FiltrSelect";
import { joylarRoyxati, SARALASH } from "@/lib/sorovlar/joylar";
import { TUR_NOMI } from "@/lib/matnlar";
import { TUMANLAR, TURLAR, isTur } from "@/lib/turlar";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Joylar" };

type SP = Record<string, string | string[] | undefined>;
const bir = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function havola(sp: SP, o: Record<string, string | null>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && v) p.set(k, v);
  for (const [k, v] of Object.entries(o)) {
    if (v) p.set(k, v);
    else p.delete(k);
  }
  return `/joylar${p.size ? `?${p}` : ""}`;
}

export default async function JoylarSahifasi({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const tur = bir(sp.tur);
  const tuman = bir(sp.tuman);
  const q = bir(sp.q);
  const darhol = bir(sp.darhol) === "1";
  const saralash = bir(sp.saralash) || "tavsiya";

  const joylar = await joylarRoyxati({ tur, tuman, q, darhol, saralash });

  const chip = (faol: boolean) =>
    cn(
      "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[4px] px-4 text-sm font-medium transition",
      faol ? "bg-siyoh text-white" : "bg-sirt text-xira hover:text-siyoh",
    );

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 md:pt-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Joylar</h1>
        <form action="/joylar" className="flex w-full items-center gap-2 rounded-[4px] bg-sirt p-1 pl-4 shadow-karta md:w-96">
          {tur && <input type="hidden" name="tur" value={tur} />}
          {tuman && <input type="hidden" name="tuman" value={tuman} />}
          {darhol && <input type="hidden" name="darhol" value="1" />}
          <Search size={17} className="shrink-0 text-xira" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Joy yoki xizmat nomi"
            className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-xira-2"
          />
          <button className={tugma("asosiy", "sm", "h-9")}>Qidirish</button>
        </form>
      </div>

      <div className="scroll-yashirin -mx-4 mt-5 flex items-center gap-2 overflow-x-auto px-4 pb-1">
        <Link href={havola(sp, { tur: null })} className={chip(!isTur(tur))}>
          Hammasi
        </Link>
        {TURLAR.map((t) => (
          <Link key={t} href={havola(sp, { tur: t })} className={chip(tur === t)}>
            {TUR_NOMI[t]}
          </Link>
        ))}
        <span className="mx-1 h-6 w-px shrink-0 bg-chiziq" />
        <Link href={havola(sp, { darhol: darhol ? null : "1" })} className={chip(darhol)} aria-pressed={darhol}>
          <Zap size={14} className={darhol ? "fill-white" : "fill-yashil text-yashil"} /> Darhol tasdiqlanadi
        </Link>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <FiltrSelect
          nom="tuman"
          qiymat={tuman}
          belgi={<MapPin size={15} className="text-xira" />}
          variantlar={[{ qiymat: "", nom: "Barcha tumanlar" }, ...TUMANLAR.map((t) => ({ qiymat: t, nom: t }))]}
        />
        <FiltrSelect
          nom="saralash"
          qiymat={saralash}
          belgi={<ArrowUpDown size={15} className="text-xira" />}
          variantlar={SARALASH.map((s) => ({ qiymat: s.qiymat, nom: s.nom }))}
        />
        <span className="ml-auto text-sm text-xira">{joylar.length} ta joy</span>
      </div>

      {q && (
        <p className="mt-4 text-sm text-xira">
          «<span className="text-siyoh">{q}</span>» bo&apos;yicha natijalar ·{" "}
          <Link href={havola(sp, { q: null })} className="underline">
            tozalash
          </Link>
        </p>
      )}

      <div className="mt-5">
        {joylar.length ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {joylar.map((j) => (
              <JoyKartasi key={j.id} joy={j} />
            ))}
          </div>
        ) : (
          <BoshHolat
            belgi={<SearchX size={36} />}
            sarlavha="Hech narsa topilmadi"
            matn="Filtrlarni o'zgartirib ko'ring yoki boshqa tumanni tanlang."
          >
            <Link href="/joylar" className={tugma("ikkilamchi", "sm")}>
              Filtrlarni tozalash
            </Link>
          </BoshHolat>
        )}
      </div>
    </div>
  );
}
