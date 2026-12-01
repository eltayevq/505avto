import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  CalendarCheck2,
  Clock3,
  MessageSquareText,
  Search,
  SlidersHorizontal,
  Wallet,
  Zap,
} from "lucide-react";
import { BolimSarlavha, HolatBelgisi, Karta } from "@/components/ui";
import { JoyKartasi } from "@/components/sayt/JoyKartasi";
import { TurBelgisi } from "@/components/sayt/TurBelgisi";
import { joylarRoyxati, joylarSoni } from "@/lib/sorovlar/joylar";
import { mijozBronlari } from "@/lib/sorovlar/bronlar";
import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { TUR_NOMI } from "@/lib/matnlar";
import { TURLAR, type Tur } from "@/lib/turlar";
import { nisbiySana, salomlashuv, sanaQismlar, toshkentHozir } from "@/lib/vaqt";
import { BRAND_NAME } from "@/config/brand";

const TUR_TAVSIF: Record<Tur, string> = {
  SERVIS: "Diagnostika, moy, xodovoy",
  MOYKA: "Kuzov, salon, motor",
  DETAILING: "Polirovka, keramika",
};

export default async function BoshSahifa() {
  const hozir = toshkentHozir();
  const q = sanaQismlar(hozir.sana);
  const f = await joriyFoydalanuvchi();
  const [joylar, sonlar, bronlar] = await Promise.all([
    joylarRoyxati(),
    joylarSoni(),
    f.mijozTelefon ? mijozBronlari(f.mijozTelefon) : Promise.resolve([]),
  ]);
  const darhol = joylar.filter((j) => j.bronDarajasi !== "SOROV").slice(0, 8);
  const engYaxshi = [...joylar]
    .filter((j) => j.reyting.soni >= 3)
    .sort((a, b) => (b.reyting.ortacha ?? 0) - (a.reyting.ortacha ?? 0))
    .slice(0, 6);

  const faolBronlar = bronlar
    .filter((b) => ["KUTILMOQDA", "VAQT_TAKLIF_QILINDI", "TASDIQLANDI", "JARAYONDA"].includes(b.holat) && b.sana >= hozir.sana)
    .sort((a, b) => (a.sana + a.vaqt).localeCompare(b.sana + b.vaqt));
  const sharhKutmoqda = bronlar.filter((b) => b.holat === "YAKUNLANDI" && !b.sharh).length;
  const yaqin = faolBronlar[0];

  return (
    <>
      <section className="gradient-tepa">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 pb-10 pt-8 md:grid-cols-[1.2fr_1fr] md:items-end md:pb-14 md:pt-14">
          <div>
            <p className="text-sm text-xira">
              {q.haftaToliq}, {Number(q.kun)}-{q.oyToliq}
            </p>
            <h1 className="mt-2 text-4xl font-semibold leading-[1.1] tracking-tight md:text-5xl">
              {salomlashuv(hozir.daqiqa)}!
              <br />
              <span className="text-xira">Mashinangizga nima kerak?</span>
            </h1>
            <form action="/joylar" className="mt-6 flex max-w-xl items-center gap-2 rounded-full bg-sirt p-1.5 pl-4 shadow-karta">
              <Search size={18} className="shrink-0 text-xira" />
              <input
                name="q"
                placeholder="Moy almashtirish, moyka, polirovka..."
                className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-xira-2"
              />
              <button className="grid size-10 shrink-0 place-items-center rounded-full bg-siyoh text-white" aria-label="Qidirish">
                <SlidersHorizontal size={17} />
              </button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-xira">
              <span className="inline-flex items-center gap-1 rounded-full bg-sirt/70 px-3 py-1.5">
                <BadgeCheck size={14} className="text-urgu" /> Tekshirilgan joylar
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-sirt/70 px-3 py-1.5">
                <Clock3 size={14} className="text-yashil" /> Navbatsiz xizmat
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-sirt/70 px-3 py-1.5">
                <Wallet size={14} className="text-sariq" /> To&apos;lov joyida
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {yaqin ? (
              <Link href={`/bron/${yaqin.kod}`} className="block">
                <Karta className="flex items-center gap-3 p-4 transition hover:shadow-suzuvchi">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-xira">Yaqin broningiz</p>
                    <p className="truncate font-semibold">
                      {yaqin.joy.nom} · {nisbiySana(yaqin.sana)}, {yaqin.vaqt}
                    </p>
                  </div>
                  <HolatBelgisi holat={yaqin.holat} />
                  <ArrowRight size={18} className="shrink-0 text-xira" />
                </Karta>
              </Link>
            ) : (
              <Link href="/joylar?darhol=1" className="block">
                <Karta className="flex items-center gap-3 p-4 transition hover:shadow-suzuvchi">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-xira">Bugun bo&apos;sh vaqt bor</p>
                    <p className="truncate font-semibold">Darhol tasdiqlanadigan joylar</p>
                  </div>
                  <span className="rounded-full bg-siyoh px-2 py-0.5 text-xs text-white">{darhol.length} ta</span>
                  <ArrowRight size={18} className="shrink-0 text-xira" />
                </Karta>
              </Link>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Link href="/mening-bronlarim">
                <Karta className="h-full p-4 transition hover:shadow-suzuvchi">
                  <div className="flex items-center justify-between text-xira">
                    <CalendarCheck2 size={18} />
                    <ArrowRight size={16} />
                  </div>
                  <p className="mt-4 text-2xl font-semibold">{f.mijozTelefon ? faolBronlar.length : "—"}</p>
                  <p className="text-sm text-xira">Faol bronlar</p>
                </Karta>
              </Link>
              <Link href="/mening-bronlarim">
                <Karta className="h-full p-4 transition hover:shadow-suzuvchi">
                  <div className="flex items-center justify-between text-xira">
                    <MessageSquareText size={18} />
                    <ArrowRight size={16} />
                  </div>
                  <p className="mt-4 text-2xl font-semibold">{f.mijozTelefon ? sharhKutmoqda : "—"}</p>
                  <p className="text-sm text-xira">Sharh kutmoqda</p>
                </Karta>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-2">
        <section>
          <BolimSarlavha>Nima kerak?</BolimSarlavha>
          <div className="grid gap-3 sm:grid-cols-3">
            {TURLAR.map((t) => (
              <Link key={t} href={`/joylar?tur=${t}`}>
                <Karta className="flex items-center gap-4 p-4 transition hover:shadow-suzuvchi">
                  <TurBelgisi tur={t} olcham="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{TUR_NOMI[t]}</p>
                    <p className="truncate text-sm text-xira">{TUR_TAVSIF[t]}</p>
                  </div>
                  <span className="text-sm text-xira">{sonlar[t] ?? 0} ta</span>
                </Karta>
              </Link>
            ))}
          </div>
        </section>

        {darhol.length > 0 && (
          <section>
            <BolimSarlavha havola="/joylar?darhol=1">
              <span className="inline-flex items-center gap-2">
                <Zap size={18} className="fill-yashil text-yashil" /> Darhol tasdiqlanadi
              </span>
            </BolimSarlavha>
            <div className="scroll-yashirin -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
              {darhol.map((j) => (
                <JoyKartasi key={j.id} joy={j} className="w-[300px] shrink-0 snap-start" />
              ))}
            </div>
          </section>
        )}

        {engYaxshi.length > 0 && (
          <section>
            <BolimSarlavha havola="/joylar?saralash=reyting">Eng yuqori baholangan</BolimSarlavha>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {engYaxshi.map((j) => (
                <JoyKartasi key={j.id} joy={j} />
              ))}
            </div>
          </section>
        )}

        <section>
          <BolimSarlavha>{BRAND_NAME} qanday ishlaydi</BolimSarlavha>
          <div className="grid gap-3 md:grid-cols-3">
            {[
              { b: Search, s: "Taqqoslang", m: "Narx, reyting va haqiqiy mijozlar sharhlarini bir joyda ko'ring." },
              { b: CalendarClock, s: "Vaqtni band qiling", m: "Bo'sh vaqtni tanlang. Ko'p joylar bronni darhol tasdiqlaydi, qolganlari 15 daqiqada javob beradi." },
              { b: Wallet, s: "Navbatsiz xizmat oling", m: "Belgilangan vaqtda boring. To'lov joyida, xizmatdan keyin." },
            ].map((x, i) => (
              <Karta key={x.s} className="p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-fon">
                    <x.b size={18} />
                  </span>
                  <span className="text-sm text-xira">{i + 1}-qadam</span>
                </div>
                <p className="mt-4 font-semibold">{x.s}</p>
                <p className="mt-1 text-sm text-xira">{x.m}</p>
              </Karta>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
