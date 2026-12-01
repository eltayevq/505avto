import Link from "next/link";
import { ArrowUpRight, ChevronRight, Search } from "lucide-react";
import { BolimSarlavha } from "@/components/ui";
import { JoyKartasi } from "@/components/sayt/JoyKartasi";
import { TurBelgisi } from "@/components/sayt/TurBelgisi";
import { TekshirilganBelgi } from "@/components/sayt/TekshirilganBelgi";
import { joylarRoyxati, joylarSoni } from "@/lib/sorovlar/joylar";
import { keyingiBoshVaqtlar, mijozBronlari } from "@/lib/sorovlar/bronlar";
import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { HOLAT_NOMI, TUR_NOMI } from "@/lib/matnlar";
import { TURLAR, type Holat } from "@/lib/turlar";
import { nisbiySana, toshkentHozir } from "@/lib/vaqt";

const TUR_IZOH = { SERVIS: "diagnostika, moy, xodovoy", MOYKA: "kuzov, salon, motor", DETAILING: "polirovka, keramika" } as const;

export default async function BoshSahifa() {
  const hozir = toshkentHozir();
  const f = await joriyFoydalanuvchi();
  const [joylar, sonlar, bronlar, boshVaqtlar] = await Promise.all([
    joylarRoyxati(),
    joylarSoni(),
    f.mijozTelefon ? mijozBronlari(f.mijozTelefon) : Promise.resolve([]),
    keyingiBoshVaqtlar(5),
  ]);
  const darhol = joylar.filter((j) => j.bronDarajasi !== "SOROV").slice(0, 6);
  const engYaxshi = [...joylar]
    .filter((j) => j.reyting.soni >= 3)
    .sort((a, b) => (b.reyting.ortacha ?? 0) - (a.reyting.ortacha ?? 0))
    .slice(0, 3);
  const yaqin = bronlar
    .filter((b) => ["KUTILMOQDA", "VAQT_TAKLIF_QILINDI", "TASDIQLANDI", "JARAYONDA"].includes(b.holat) && b.sana >= hozir.sana)
    .sort((a, b) => (a.sana + a.vaqt).localeCompare(b.sana + b.vaqt))[0];

  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="pt-6 md:pt-12">
        <h1 className="text-[40px] font-medium leading-[1.05] tracking-tight md:text-6xl">
          Servis va moyka
          <br />
          <span className="text-xira">navbatsiz</span>
        </h1>
        <form action="/joylar" className="mt-7 flex h-14 max-w-2xl items-center gap-3 rounded-2xl bg-sirt pl-4 pr-1.5">
          <Search size={19} className="shrink-0 text-xira" />
          <input
            name="q"
            placeholder="Xizmat yoki joy nomi"
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-xira"
          />
          <button className="h-11 rounded-xl bg-siyoh px-5 text-sm font-medium text-white">Qidirish</button>
        </form>

        <div className="mt-4 grid grid-cols-3 gap-2 md:gap-3">
          {TURLAR.map((t) => (
            <Link key={t} href={`/joylar?tur=${t}`} className="rounded-karta bg-sirt p-4 transition hover:bg-sirt-2">
              <TurBelgisi tur={t} olcham="sm" />
              <p className="mt-6 font-medium">{TUR_NOMI[t]}</p>
              <p className="text-sm text-xira">
                {sonlar[t] ?? 0} ta joy<span className="max-md:hidden"> · {TUR_IZOH[t]}</span>
              </p>
            </Link>
          ))}
        </div>
      </section>

      {yaqin && (
        <Link href={`/bron/${yaqin.kod}`} className="mt-4 flex items-center gap-4 rounded-karta bg-siyoh p-5 text-white">
          <div className="min-w-0 flex-1">
            <p className="text-sm text-white/60">
              Broningiz · {HOLAT_NOMI[yaqin.holat as Holat].toLowerCase()}
            </p>
            <p className="mt-0.5 truncate text-lg">
              {yaqin.joy.nom}, {nisbiySana(yaqin.sana).toLowerCase()} {yaqin.vaqt}
            </p>
          </div>
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-siyoh">
            <ChevronRight size={20} />
          </span>
        </Link>
      )}

      {boshVaqtlar.length > 0 && (
        <section className="mt-12">
          <BolimSarlavha havola="/joylar?darhol=1">Hozir bo&apos;sh</BolimSarlavha>
          <div className="divide-y divide-chiziq rounded-karta bg-sirt px-5">
            {boshVaqtlar.map((v) => (
              <Link key={v.slug} href={`/joylar/${v.slug}#bron`} className="flex items-center gap-4 py-4">
                <span className="w-12 shrink-0 text-[15px] tabular-nums">{v.vaqt}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex min-w-0 items-center gap-1">
                    <span className="truncate font-medium">{v.nom}</span>
                    {v.tekshirilgan && <TekshirilganBelgi olcham={16} />}
                  </span>
                  <span className="block truncate text-sm text-xira">
                    {v.xizmat} · {v.tuman}
                  </span>
                </span>
                <span className="text-sm text-xira">{nisbiySana(v.sana, hozir.sana).toLowerCase()}</span>
                <ChevronRight size={18} className="shrink-0 text-xira-2" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {darhol.length > 0 && (
        <section className="mt-12">
          <BolimSarlavha havola="/joylar?darhol=1">Darhol tasdiqlanadi</BolimSarlavha>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {darhol.map((j) => (
              <JoyKartasi key={j.id} joy={j} />
            ))}
          </div>
        </section>
      )}

      {engYaxshi.length > 0 && (
        <section className="mt-12">
          <BolimSarlavha havola="/joylar?saralash=reyting">Yuqori baholangan</BolimSarlavha>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {engYaxshi.map((j) => (
              <JoyKartasi key={j.id} joy={j} />
            ))}
          </div>
        </section>
      )}

      <Link href="/hamkor-bolish" className="mt-12 flex items-center justify-between gap-4 rounded-karta bg-sirt p-5">
        <div>
          <p className="font-medium">Ustaxona yoki moykangiz bormi?</p>
          <p className="text-sm text-xira">Platformaga qo&apos;shing va bronlarni onlayn qabul qiling</p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-siyoh text-white">
          <ArrowUpRight size={18} />
        </span>
      </Link>
    </div>
  );
}
