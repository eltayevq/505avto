import { muddatiOtganlarniYop } from "@/lib/sorovlar/bronlar";
import Link from "next/link";
import { BellRing, CalendarCheck2, CalendarDays, Clock3, Inbox, Star, Timer } from "lucide-react";
import { db } from "@/lib/db";
import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { BRON_INCLUDE, hamkorBronT, ortachaJavobDaqiqa } from "@/lib/sorovlar/bronlar";
import { reytinglar } from "@/lib/sorovlar/joylar";
import { BolimSarlavha, BoshHolat, Karta } from "@/components/ui";
import { HamkorBronKartasi } from "@/components/hamkor/HamkorBronKartasi";
import { AvtoYangilash } from "@/components/bron/kichik";
import { sanaMatn, sanaQosh, toshkentHozir } from "@/lib/vaqt";
import { SOROV_JAVOB_DAQIQA } from "@/config/brand";

export default async function HamkorBoshPanel() {
  await muddatiOtganlarniYop();
  const f = await joriyFoydalanuvchi();
  const joyId = f.hamkorJoyId!;
  const hozir = toshkentHozir();
  const haftaOldin = sanaQosh(hozir.sana, -6);

  const [yangi, taklif, bugungi, yaqin, haftaYakun, rey, javob] = await Promise.all([
    db.bron.findMany({ where: { joyId, holat: "KUTILMOQDA" }, include: BRON_INCLUDE, orderBy: { yaratilgan: "asc" } }),
    db.bron.findMany({ where: { joyId, holat: "VAQT_TAKLIF_QILINDI" }, include: BRON_INCLUDE, orderBy: { sana: "asc" } }),
    db.bron.findMany({
      where: { joyId, sana: hozir.sana, holat: { in: ["TASDIQLANDI", "JARAYONDA", "YAKUNLANDI", "KELMADI"] } },
      include: BRON_INCLUDE,
      orderBy: { vaqt: "asc" },
    }),
    db.bron.findMany({
      where: { joyId, sana: { gt: hozir.sana, lte: sanaQosh(hozir.sana, 7) }, holat: "TASDIQLANDI" },
      include: BRON_INCLUDE,
      orderBy: [{ sana: "asc" }, { vaqt: "asc" }],
    }),
    db.bron.count({ where: { joyId, holat: "YAKUNLANDI", sana: { gte: haftaOldin, lte: hozir.sana } } }),
    reytinglar([joyId]),
    ortachaJavobDaqiqa(joyId),
  ]);
  const r = rey.get(joyId);
  const bugunFaol = bugungi.filter((b) => b.holat === "TASDIQLANDI" || b.holat === "JARAYONDA");

  const kunlar = new Map<string, typeof yaqin>();
  for (const b of yaqin) kunlar.set(b.sana, [...(kunlar.get(b.sana) ?? []), b]);

  return (
    <div className="space-y-8">
      <AvtoYangilash soniya={20} />
      <div>
        <p className="text-sm text-xira">{sanaMatn(hozir.sana)}</p>
        <h1 className="text-3xl font-medium tracking-tight">Bugungi navbat</h1>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat belgi={<BellRing size={18} />} qiymat={yangi.length} nom="Yangi so'rovlar" urgu={yangi.length > 0} />
        <Stat belgi={<CalendarCheck2 size={18} />} qiymat={bugunFaol.length} nom="Bugun kutilayotgan" />
        <Stat belgi={<CalendarDays size={18} />} qiymat={haftaYakun} nom="7 kunda yakunlangan" />
        <Stat
          belgi={javob != null ? <Timer size={18} /> : <Star size={18} />}
          qiymat={javob != null ? `${javob} daq` : r?.ortacha ? r.ortacha.toFixed(1) : "—"}
          nom={javob != null ? `O'rtacha javob (me'yor ${SOROV_JAVOB_DAQIQA})` : "Reyting"}
        />
      </div>

      <section>
        <BolimSarlavha>Javob kutayotgan so&apos;rovlar</BolimSarlavha>
        {yangi.length ? (
          <div className="space-y-3">
            {yangi.map((b) => (
              <HamkorBronKartasi key={b.id} bron={hamkorBronT(b)} bugun={hozir.sana} />
            ))}
          </div>
        ) : (
          <BoshHolat belgi={<Inbox size={32} />} sarlavha="Yangi so'rov yo'q" matn="Mijoz bron qilishi bilan shu yerda paydo bo'ladi. Sahifa o'zi yangilanadi." />
        )}
      </section>

      {taklif.length > 0 && (
        <section>
          <BolimSarlavha>Mijoz javobini kutmoqda</BolimSarlavha>
          <div className="space-y-3">
            {taklif.map((b) => (
              <HamkorBronKartasi key={b.id} bron={hamkorBronT(b)} bugun={hozir.sana} />
            ))}
          </div>
        </section>
      )}

      <section>
        <BolimSarlavha havola="/hamkor/bronlar">Bugungi bronlar</BolimSarlavha>
        {bugungi.length ? (
          <div className="space-y-3">
            {bugungi.map((b) => (
              <HamkorBronKartasi key={b.id} bron={hamkorBronT(b)} bugun={hozir.sana} />
            ))}
          </div>
        ) : (
          <BoshHolat belgi={<Clock3 size={32} />} sarlavha="Bugunga bron yo'q" />
        )}
      </section>

      {kunlar.size > 0 && (
        <section>
          <BolimSarlavha havola="/hamkor/bronlar?tab=tasdiqlangan">Yaqin kunlar</BolimSarlavha>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {[...kunlar.entries()].map(([sana, ro]) => (
              <Karta key={sana} className="min-w-0 p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{sanaMatn(sana)}</p>
                  <span className="text-sm text-xira">{ro.length} ta bron</span>
                </div>
                <div className="my-3 h-px bg-chiziq" />
                <ul className="space-y-2 text-sm">
                  {ro.map((b) => (
                    <li key={b.id} className="flex items-center gap-3">
                      <span className="w-12 font-semibold tabular-nums">{b.vaqt}</span>
                      <span className="min-w-0 flex-1 truncate">{b.xizmat.nom}</span>
                      <span className="max-w-[40%] truncate text-xira">{b.mijozIsm}</span>
                    </li>
                  ))}
                </ul>
              </Karta>
            ))}
          </div>
        </section>
      )}

      <p className="text-center text-sm text-xira">
        Bo&apos;sh vaqtlar va ish soatlarini <Link href="/hamkor/sozlamalar" className="text-siyoh underline">Vaqt va jadval</Link>{" "}
        bo&apos;limida sozlang.
      </p>
    </div>
  );
}

function Stat({ belgi, qiymat, nom, urgu }: { belgi: React.ReactNode; qiymat: React.ReactNode; nom: string; urgu?: boolean }) {
  return (
    <Karta className={urgu ? "bg-siyoh p-4 text-white" : "p-4"}>
      <span className={urgu ? "text-white/70" : "text-xira"}>{belgi}</span>
      <p className="mt-4 text-2xl font-semibold">{qiymat}</p>
      <p className={urgu ? "text-sm text-white/70" : "text-sm text-xira"}>{nom}</p>
    </Karta>
  );
}
