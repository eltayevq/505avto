import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarClock, Clock3, Search, Wallet } from "lucide-react";
import { BolimSarlavha, HolatBelgisi } from "@/components/ui";
import { JoyKartasi } from "@/components/sayt/JoyKartasi";
import { joylarRoyxati, joylarSoni } from "@/lib/sorovlar/joylar";
import { keyingiBoshVaqtlar, mijozBronlari } from "@/lib/sorovlar/bronlar";
import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { TUR_NOMI } from "@/lib/matnlar";
import { TURLAR } from "@/lib/turlar";
import { nisbiySana, sanaQismlar, toshkentHozir } from "@/lib/vaqt";
import { BRAND_NAME } from "@/config/brand";

export default async function BoshSahifa() {
  const hozir = toshkentHozir();
  const q = sanaQismlar(hozir.sana);
  const f = await joriyFoydalanuvchi();
  const [joylar, sonlar, bronlar, tablo] = await Promise.all([
    joylarRoyxati(),
    joylarSoni(),
    f.mijozTelefon ? mijozBronlari(f.mijozTelefon) : Promise.resolve([]),
    keyingiBoshVaqtlar(6),
  ]);
  const darhol = joylar.filter((j) => j.bronDarajasi !== "SOROV").slice(0, 6);
  const engYaxshi = [...joylar]
    .filter((j) => j.reyting.soni >= 3)
    .sort((a, b) => (b.reyting.ortacha ?? 0) - (a.reyting.ortacha ?? 0))
    .slice(0, 6);
  const yaqin = bronlar
    .filter((b) => ["KUTILMOQDA", "VAQT_TAKLIF_QILINDI", "TASDIQLANDI", "JARAYONDA"].includes(b.holat) && b.sana >= hozir.sana)
    .sort((a, b) => (a.sana + a.vaqt).localeCompare(b.sana + b.vaqt))[0];

  return (
    <>
      <section className="bg-asfalt text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-12 pt-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pb-16 lg:pt-14">
          <div>
            <p className="text-sm text-white/60">
              Toshkent · {q.haftaToliq}, {Number(q.kun)}-{q.oyToliq}
            </p>
            <h1 className="mt-3 text-5xl leading-[0.95] sm:text-6xl lg:text-7xl">Mashinangizni navbatsiz topshiring.</h1>
            <p className="mt-5 max-w-md text-white/70">
              Tekshirilgan servis, moyka va detailing joylari. Bo&apos;sh vaqtni ko&apos;ring, band qiling, to&apos;lovni joyida qiling.
            </p>
            <form action="/joylar" className="mt-7 flex h-14 max-w-xl overflow-hidden rounded-[4px] bg-white text-siyoh">
              <label className="flex min-w-0 flex-1 items-center gap-3 pl-4">
                <Search size={19} className="shrink-0 text-xira" />
                <input
                  name="q"
                  placeholder="Moy almashtirish, polirovka..."
                  className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-xira-2"
                />
              </label>
              <button className="bg-signal px-5 font-bold">Qidirish</button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              {TURLAR.map((t) => (
                <Link
                  key={t}
                  href={`/joylar?tur=${t}`}
                  className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-white/25 px-3.5 text-sm font-semibold hover:border-signal hover:text-signal"
                >
                  {TUR_NOMI[t]} <span className="text-white/50">{sonlar[t] ?? 0}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Tablo: eng yaqin bo'sh vaqtlar */}
          <div className="rounded-[6px] border border-white/15 bg-black/40">
            <div className="flex items-center justify-between border-b border-white/15 px-4 py-3">
              <p className="font-bold">Hozir bo&apos;sh vaqtlar</p>
              <p className="text-sm tabular-nums text-white/60">{hozir.vaqt} holatiga</p>
            </div>
            {tablo.length ? (
              <ul>
                {tablo.map((t) => (
                  <li key={t.slug} className="border-b border-white/10 last:border-0">
                    <Link href={`/joylar/${t.slug}#bron`} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 px-4 py-3 hover:bg-white/5">
                      <span className="text-2xl font-extrabold tabular-nums text-signal [font-stretch:80%]">{t.vaqt}</span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{t.nom}</span>
                        <span className="block truncate text-sm text-white/55">
                          {t.xizmat} · {t.tuman}
                        </span>
                      </span>
                      <span className="text-right text-sm text-white/70">{nisbiySana(t.sana, hozir.sana)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-8 text-sm text-white/60">Yaqin 3 kunda bo&apos;sh vaqt topilmadi.</p>
            )}
            <Link href="/joylar?darhol=1" className="flex items-center justify-between border-t border-white/15 px-4 py-3 text-sm font-semibold text-signal">
              Darhol tasdiqlanadigan barcha joylar <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="yol-chizigi" aria-hidden />
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-8">
        {yaqin && (
          <Link
            href={`/bron/${yaqin.kod}`}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[6px] border-2 border-siyoh bg-sirt px-4 py-3"
          >
            <span className="raqam rounded-[3px] border-2 border-siyoh px-2 py-0.5 text-sm">{yaqin.kod}</span>
            <span className="font-semibold">
              {yaqin.joy.nom} · {nisbiySana(yaqin.sana)}, {yaqin.vaqt}
            </span>
            <HolatBelgisi holat={yaqin.holat} />
            <span className="ml-auto inline-flex items-center gap-1 text-sm font-semibold">
              Broningiz <ArrowRight size={16} />
            </span>
          </Link>
        )}

        {darhol.length > 0 && (
          <section>
            <BolimSarlavha havola="/joylar?darhol=1">Darhol tasdiqlanadi</BolimSarlavha>
            <p className="-mt-1 mb-4 text-sm text-xira">Bo&apos;sh vaqtni tanlaysiz — bron shu zahoti tasdiqlanadi, qo&apos;ng&apos;iroq kerak emas.</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {darhol.map((j) => (
                <JoyKartasi key={j.id} joy={j} />
              ))}
            </div>
          </section>
        )}

        {engYaxshi.length > 0 && (
          <section>
            <BolimSarlavha havola="/joylar?saralash=reyting">Mijozlar baholagan</BolimSarlavha>
            <p className="-mt-1 mb-4 text-sm text-xira">Sharhni faqat platforma orqali xizmat olgan mijoz qoldira oladi.</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {engYaxshi.map((j) => (
                <JoyKartasi key={j.id} joy={j} />
              ))}
            </div>
          </section>
        )}

        <section className="grid gap-px overflow-hidden rounded-[6px] border border-chiziq bg-chiziq md:grid-cols-3">
          {[
            { b: BadgeCheck, s: "Har bir joy tekshirilgan", m: `${BRAND_NAME} jamoasi ustaxonaga borib, narx va sharoitni ko'rib chiqqan.` },
            { b: CalendarClock, s: "Vaqt kafolatlangan", m: "Ko'p joylar bronni darhol tasdiqlaydi, qolganlari 15 daqiqada javob beradi." },
            { b: Wallet, s: "To'lov joyida", m: "Oldindan pul o'tkazmaysiz. Xizmatdan keyin ustaxonaning o'ziga to'laysiz." },
          ].map((x) => (
            <div key={x.s} className="flex gap-3 bg-sirt p-5">
              <x.b size={22} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">{x.s}</p>
                <p className="mt-1 text-sm text-xira">{x.m}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] bg-signal px-5 py-5">
          <div className="flex items-center gap-3">
            <Clock3 size={24} />
            <p className="text-lg font-bold">Ustaxona yoki moykangiz bormi? Bronlarni shu yerdan qabul qiling.</p>
          </div>
          <Link href="/hamkor" className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-siyoh px-5 font-semibold text-white">
            Hamkor paneli <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </>
  );
}
