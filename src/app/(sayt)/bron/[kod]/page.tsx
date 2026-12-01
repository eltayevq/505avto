import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AlertTriangle, ArrowLeft, CalendarClock, CarFront, Check, CircleX, Clock3, MapPin, MessageSquareText, Navigation, PartyPopper, Phone, RotateCcw, Search } from "lucide-react";
import { HolatBelgisi, Karta, MalumotQator, tugma, Yulduzlar } from "@/components/ui";
import { TurBelgisi } from "@/components/sayt/TurBelgisi";
import { AvtoYangilash, NusxaTugmasi, Taymer } from "@/components/bron/kichik";
import { BekorQilish, SharhFormasi, TaklifJavobi } from "@/components/bron/MijozAmallari";
import { bronKodBoyicha } from "@/lib/sorovlar/bronlar";
import { bosqichlar, kechikkanmi } from "@/lib/bron/holat";
import { joriyFoydalanuvchi } from "@/lib/auth";
import { davomiylik, narxOraligi } from "@/lib/format";
import { HOLAT_NOMI, KIM_NOMI } from "@/lib/matnlar";
import type { Holat, Kim, Tur } from "@/lib/turlar";
import { lahzaToshkent, nisbiySana, sanaMatn } from "@/lib/vaqt";
import { cn } from "@/lib/cn";

type Props = { params: Promise<{ kod: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kod } = await params;
  return { title: `Bron ${decodeURIComponent(kod)}` };
}

export default async function BronSahifasi({ params, searchParams }: Props) {
  const { kod } = await params;
  const sp = await searchParams;
  const [bron, f] = await Promise.all([bronKodBoyicha(decodeURIComponent(kod)), joriyFoydalanuvchi()]);
  if (!bron) notFound();

  const holat = bron.holat as Holat;
  // Mijoz amallari (bekor qilish, taklifga javob, sharh) faqat bron egasiga
  const mijoz = f.kirgan && f.telefon === bron.mijozTelefon;
  // Bron tafsilotlari (ism, telefon, mashina) faqat egasi, joy hamkori va adminga ko'rinadi
  const ruxsat = mijoz || f.adminmi || f.hamkorJoylari.some((j) => j.id === bron.joyId);
  if (!ruxsat) {
    if (!f.kirgan) redirect(`/kirish?qayerga=${encodeURIComponent(`/bron/${bron.kod}`)}`);
    notFound();
  }
  const kechikkan = kechikkanmi(bron);
  const { qadamlar, joriy } = bosqichlar(holat, bron.darhol);
  const kutishda = holat === "KUTILMOQDA" || holat === "VAQT_TAKLIF_QILINDI";
  const bekorMumkin = mijoz && ["KUTILMOQDA", "TASDIQLANDI"].includes(holat);
  const xaritaUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${bron.joy.manzil}, Toshkent`)}`;

  // Bosqich vaqtlari tarixdan olinadi
  const bosqichVaqti = (kalit: string) => {
    const t =
      kalit === "YUBORILDI" ? bron.tarix[0] : [...bron.tarix].reverse().find((x) => x.holat === kalit);
    return t ? lahzaToshkent(t.vaqt) : null;
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6">
      {kutishda && <AvtoYangilash soniya={15} />}
      <div className="flex items-center justify-between">
        <Link href="/mening-bronlarim" className="inline-flex items-center gap-1.5 text-sm text-xira hover:text-siyoh">
          <ArrowLeft size={16} /> Bronlarim
        </Link>
        <span className="text-sm font-medium">Bron tafsilotlari</span>
        <span className="w-20" />
      </div>

      {sp.yangi && (
        <div className="mt-4 flex items-center gap-3 rounded-karta bg-siyoh p-4 text-white">
          <PartyPopper size={22} className="shrink-0" />
          <div className="text-sm">
            <p className="font-semibold">{bron.darhol ? "Vaqt band qilindi!" : "So'rov yuborildi!"}</p>
            <p className="text-white/70">
              Bron kodini saqlab qo&apos;ying: <b>{bron.kod}</b>. Bronlaringiz «Bronlarim» bo&apos;limida turadi.
            </p>
          </div>
        </div>
      )}

      {/* Kod, holat va bosqichlar */}
      <Karta className="mt-4 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <TurBelgisi tur={bron.joy.tur as Tur} />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-xira">Bron kodi</p>
            <div className="flex items-center gap-1">
              <p className="whitespace-nowrap text-lg font-semibold tracking-wide">{bron.kod}</p>
              <NusxaTugmasi matn={bron.kod} />
            </div>
          </div>
          <HolatBelgisi holat={holat} className="px-3 py-1 text-sm" />
        </div>

        <div className="mt-6">
          <div className="flex items-start">
            {qadamlar.map((q, i) => {
              const bajarilgan = i <= joriy;
              const vaqt = bajarilgan ? bosqichVaqti(q.kalit) : null;
              return (
                <div key={q.kalit} className="relative flex flex-1 flex-col items-center text-center">
                  {i > 0 && (
                    <span
                      className={cn(
                        "absolute right-1/2 top-3 h-1 w-full -translate-y-1/2",
                        i <= joriy ? "bg-siyoh" : "bg-chiziq",
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "relative z-10 grid size-6 place-items-center rounded-full border-2",
                      bajarilgan ? "border-siyoh bg-siyoh text-white" : "border-chiziq bg-sirt",
                    )}
                  >
                    {bajarilgan && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span className={cn("mt-2 text-xs font-medium", !bajarilgan && "text-xira")}>{q.nom}</span>
                  {vaqt && <span className="text-[11px] text-xira">{vaqt.vaqt}</span>}
                </div>
              );
            })}
          </div>
        </div>
      </Karta>

      {/* Holatga qarab asosiy blok */}
      <div className="mt-4 space-y-4">
        {holat === "KUTILMOQDA" && !kechikkan && bron.javobMuddati && (
          <Karta className="flex items-center gap-4 border border-sariq/20 bg-sariq-och/50 p-5">
            <Clock3 className="shrink-0 text-sariq" size={28} />
            <div className="flex-1 text-sm">
              <p className="font-semibold">Joy so&apos;rovingizni ko&apos;rib chiqmoqda</p>
              <p className="text-xira">Javob kelishi bilan bu sahifa o&apos;zi yangilanadi.</p>
            </div>
            <Taymer gacha={bron.javobMuddati.toISOString()} className="font-mono text-2xl font-semibold tabular-nums text-sariq" />
          </Karta>
        )}
        {holat === "KUTILMOQDA" && kechikkan && (
          <Karta className="border border-qizil/20 p-5">
            <div className="flex gap-3">
              <AlertTriangle className="shrink-0 text-qizil" size={22} />
              <div className="text-sm">
                <p className="font-semibold">Joy hali javob bermadi</p>
                <p className="mt-1 text-xira">
                  Odatda javob 15 daqiqa ichida keladi. Kutishingiz yoki darhol tasdiqlanadigan boshqa joyni tanlashingiz
                  mumkin. Kechikish haqida admin xabardor.
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/joylar?tur=${bron.joy.tur}&darhol=1`} className={tugma("asosiy", "sm")}>
                <Search size={15} /> Darhol tasdiqlanadigan joylar
              </Link>
              <a href={`tel:${bron.joy.telefon.replace(/\s/g, "")}`} className={tugma("ikkilamchi", "sm")}>
                <Phone size={15} /> Qo&apos;ng&apos;iroq qilish
              </a>
            </div>
          </Karta>
        )}
        {holat === "VAQT_TAKLIF_QILINDI" && bron.taklifSana && bron.taklifVaqt && (
          <Karta className="border border-binafsha/20 bg-binafsha-och/40 p-5">
            <div className="flex gap-3">
              <CalendarClock className="shrink-0 text-binafsha" size={22} />
              <div className="text-sm">
                <p className="text-xira">Joy boshqa vaqt taklif qildi</p>
                <p className="text-lg font-semibold">
                  {sanaMatn(bron.taklifSana)}, {bron.taklifVaqt}
                </p>
                {bron.hamkorIzohi && <p className="mt-1">«{bron.hamkorIzohi}»</p>}
                <p className="mt-1 text-xira">
                  Siz so&apos;ragan vaqt: {sanaMatn(bron.sana, false)}, {bron.vaqt}
                </p>
              </div>
            </div>
            <div className="mt-4">
              {mijoz ? <TaklifJavobi kod={bron.kod} /> : <p className="text-sm text-xira">Mijoz javobi kutilmoqda.</p>}
            </div>
          </Karta>
        )}
        {holat === "TASDIQLANDI" && (
          <Karta className="p-5">
            <p className="text-sm text-xira">sizni kutishadi</p>
            <p className="mt-0.5 text-3xl font-medium tracking-tight">
              {nisbiySana(bron.sana)}, {bron.vaqt}
            </p>
            <p className="mt-1 text-sm text-xira">5–10 daqiqa oldin yetib boring</p>
          </Karta>
        )}
        {holat === "JARAYONDA" && (
          <Karta className="flex items-center gap-4 p-5">
            <CarFront size={28} className="shrink-0" />
            <div>
              <p className="font-semibold">Mashinangizga xizmat ko&apos;rsatilmoqda</p>
              <p className="text-sm text-xira">Taxminan {bron.tugashVaqti} gacha tayyor bo&apos;ladi.</p>
            </div>
          </Karta>
        )}
        {(holat === "RAD_ETILDI" || holat === "BEKOR_QILINDI" || holat === "KELMADI") && (
          <Karta className="p-5">
            <div className="flex gap-3">
              <CircleX size={22} className="shrink-0 text-qizil" />
              <div className="text-sm">
                <p className="font-semibold">{HOLAT_NOMI[holat]}</p>
                {(bron.hamkorIzohi || bron.tarix.at(-1)?.izoh) && (
                  <p className="mt-1 text-xira">Sabab: {holat === "RAD_ETILDI" ? bron.hamkorIzohi : bron.tarix.at(-1)?.izoh}</p>
                )}
              </div>
            </div>
            <Link href={`/joylar?tur=${bron.joy.tur}`} className={tugma("asosiy", "sm", "mt-4")}>
              Boshqa joy topish
            </Link>
          </Karta>
        )}
        {holat === "YAKUNLANDI" && (
          <Karta className="p-5">
            {bron.sharh ? (
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <MessageSquareText size={17} /> Sizning sharhingiz
                </p>
                <Yulduzlar baho={bron.sharh.baho} className="mt-2" />
                <p className="mt-1 text-sm">{bron.sharh.matn}</p>
                {!bron.sharh.korinadi && <p className="mt-1 text-xs text-xira">Moderatsiyada (saytda ko&apos;rinmaydi)</p>}
              </div>
            ) : mijoz ? (
              <div>
                <p className="font-semibold">Xizmat qanday bo&apos;ldi?</p>
                <p className="mb-3 text-sm text-xira">Sharhingiz boshqa haydovchilarga to&apos;g&apos;ri joy tanlashga yordam beradi.</p>
                <SharhFormasi kod={bron.kod} />
              </div>
            ) : (
              <p className="text-sm text-xira">Mijoz hali sharh qoldirmagan.</p>
            )}
          </Karta>
        )}

        {["YAKUNLANDI", "BEKOR_QILINDI", "RAD_ETILDI", "KELMADI"].includes(holat) ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Link href={`/joylar/${bron.joy.slug}?xizmat=${bron.xizmatId}#bron`} className={tugma("asosiy", "lg", "w-full")}>
              <RotateCcw size={18} /> Yana bron qilish
            </Link>
            <a href={`tel:${bron.joy.telefon.replace(/\s/g, "")}`} className={tugma("ikkilamchi", "lg", "w-full")}>
              <Phone size={18} /> Qo&apos;ng&apos;iroq qilish
            </a>
          </div>
        ) : (
          <a href={`tel:${bron.joy.telefon.replace(/\s/g, "")}`} className={tugma("asosiy", "lg", "w-full")}>
            <Phone size={18} /> Joyga qo&apos;ng&apos;iroq qilish
          </a>
        )}

        {/* Tafsilotlar */}
        <Karta className="bg-tinch p-1.5">
          <p className="flex items-center gap-2 px-3.5 py-2.5 text-sm text-xira">
            <MapPin size={15} /> Bron ma&apos;lumotlari
          </p>
          <div className="divide-y divide-chiziq rounded-2xl bg-sirt px-4">
            <MalumotQator nom="Joy">
              <Link href={`/joylar/${bron.joy.slug}`} className="underline-offset-2 hover:underline">
                {bron.joy.nom}
              </Link>
            </MalumotQator>
            <MalumotQator nom="Manzil">
              {bron.joy.tuman}, {bron.joy.manzil}
            </MalumotQator>
            <MalumotQator nom="Xizmat">{bron.xizmat.nom}</MalumotQator>
            <MalumotQator nom="Sana va vaqt">
              {sanaMatn(bron.sana)}, {bron.vaqt}–{bron.tugashVaqti}
            </MalumotQator>
            <MalumotQator nom="Taxminiy narx">{narxOraligi(bron.xizmat.narxDan, bron.xizmat.narxGacha)}</MalumotQator>
            <MalumotQator nom="Davomiyligi">{davomiylik(bron.xizmat.davomiylik)}</MalumotQator>
            {bron.resurs && <MalumotQator nom="Boks">{bron.resurs.nom}</MalumotQator>}
            <MalumotQator nom="Mashina">
              {bron.mashina}
              {bron.davlatRaqami && ` · ${bron.davlatRaqami}`}
            </MalumotQator>
            <MalumotQator nom="Mijoz">
              {bron.mijozIsm}, {bron.mijozTelefon}
            </MalumotQator>
            {bron.izoh && <MalumotQator nom="Izoh">{bron.izoh}</MalumotQator>}
            <MalumotQator nom={"To'lov"}>Joyida, xizmatdan keyin</MalumotQator>
          </div>
        </Karta>

        {/* Joy bilan bog'lanish */}
        <div className="flex items-center gap-3 rounded-karta bg-tinch p-3">
          <TurBelgisi tur={bron.joy.tur as Tur} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{bron.joy.nom}</p>
            <p className="truncate text-sm text-xira">{bron.joy.tuman}, {bron.joy.manzil}</p>
          </div>
          <a href={xaritaUrl} target="_blank" rel="noreferrer" aria-label="Yo'nalish" className="grid size-11 place-items-center rounded-full bg-sirt">
            <Navigation size={18} />
          </a>
          <a href={`tel:${bron.joy.telefon.replace(/\s/g, "")}`} aria-label="Qo'ng'iroq" className="grid size-11 place-items-center rounded-full bg-siyoh text-white">
            <Phone size={18} />
          </a>
        </div>

        {/* Tarix */}
        <Karta className="p-5">
          <p className="mb-4 text-sm text-xira">tarix</p>
          <ol className="space-y-0">
            {[...bron.tarix].reverse().map((t, i, arr) => {
              const v = lahzaToshkent(t.vaqt);
              return (
                <li key={t.id} className="relative flex gap-3 pb-5 last:pb-0">
                  <div className="w-16 shrink-0 text-right">
                    <p className="text-sm font-medium">{v.vaqt}</p>
                    <p className="text-[11px] text-xira">{sanaMatn(v.sana, false)}</p>
                  </div>
                  <div className="relative flex flex-col items-center">
                    <span className={cn("z-10 grid size-5 place-items-center rounded-full", i === 0 ? "bg-siyoh text-white" : "bg-chiziq text-xira")}>
                      <Check size={11} strokeWidth={3} />
                    </span>
                    {i < arr.length - 1 && <span className="absolute top-5 h-full border-l border-dashed border-xira-2" />}
                  </div>
                  <div className="min-w-0 pb-1 text-sm">
                    <p className="font-medium">{HOLAT_NOMI[t.holat as Holat] ?? t.holat}</p>
                    <p className="text-xira">
                      {KIM_NOMI[t.kim as Kim] ?? t.kim}
                      {t.izoh && ` · ${t.izoh}`}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Karta>

        {bekorMumkin && (
          <div className="flex justify-center">
            <BekorQilish kod={bron.kod} />
          </div>
        )}
      </div>
    </div>
  );
}
