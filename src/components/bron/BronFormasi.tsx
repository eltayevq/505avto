"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarX2, ChevronDown, Clock3, Info, Loader2, Wrench, Zap } from "lucide-react";
import { bronYarat, type FormHolat } from "@/actions/bron";
import { cn } from "@/lib/cn";
import { davomiylik, narxOraligi } from "@/lib/format";
import { DARAJA_BELGI } from "@/lib/matnlar";
import type { Daraja } from "@/lib/turlar";
import { haftaKuni, sanaQismlar, sanaQosh, sanaMatn } from "@/lib/vaqt";
import { kunBolagi, type VaqtVarianti } from "@/lib/bron/vaqtlar";
import { inputKlass, labelKlass, textareaKlass, tugma } from "@/components/ui";

interface XizmatT {
  id: string;
  nom: string;
  narxDan: number;
  narxGacha: number | null;
  davomiylik: number;
}

const BOLAK_NOMI = { ERTALAB: "Ertalab", KUNDUZI: "Kunduzi", KECHQURUN: "Kechqurun" } as const;
const KONTAKT_KALIT = "bron_kontakt";

export function BronFormasi({
  joyId,
  daraja,
  xizmatlar,
  ochiqKunlar,
  bugun,
  oldingaKun,
  boshlangichXizmat,
  mijozRolida,
}: {
  joyId: string;
  daraja: Daraja;
  xizmatlar: XizmatT[];
  ochiqKunlar: number[];
  bugun: string;
  oldingaKun: number;
  boshlangichXizmat?: string;
  mijozRolida: boolean;
}) {
  const [xizmatId, setXizmatId] = useState(
    xizmatlar.find((x) => x.id === boshlangichXizmat)?.id ?? xizmatlar[0]?.id ?? "",
  );
  const kunlar = useMemo(
    () => Array.from({ length: oldingaKun + 1 }, (_, i) => sanaQosh(bugun, i)),
    [bugun, oldingaKun],
  );
  const birinchiOchiq = kunlar.find((k) => ochiqKunlar.includes(haftaKuni(k))) ?? bugun;
  const [sana, setSana] = useState(birinchiOchiq);
  const [vaqt, setVaqt] = useState("");
  const [vaqtlar, setVaqtlar] = useState<VaqtVarianti[] | null>(null);
  const [yuklanmoqda, setYuklanmoqda] = useState(false);
  const [holat, amal, yuborilmoqda] = useActionState<FormHolat, FormData>(bronYarat, {});
  const kunlarRef = useRef<HTMLDivElement>(null);
  const formaRef = useRef<HTMLDivElement>(null);
  const [kontakt, setKontakt] = useState<Record<string, string>>({});

  const xizmat = xizmatlar.find((x) => x.id === xizmatId);
  const darhol = daraja !== "SOROV";
  // Umumiy xato (masalan, vaqt band bo'lib qolgan) bo'lsa vaqtlar qayta yuklanadi
  const qaytaYuklash = holat.xato ? holat : null;

  // Oldingi bronda kiritilgan ism/telefon/mashinani eslab qolamiz
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage faqat brauzerda o'qiladi
      setKontakt(JSON.parse(localStorage.getItem(KONTAKT_KALIT) || "{}"));
    } catch {
      /* bo'sh qoladi */
    }
  }, []);

  useEffect(() => {
    if (!xizmatId || !sana) return;
    let bekor = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tanlov o'zgarganda vaqtlar qayta yuklanadi
    setYuklanmoqda(true);
    setVaqt("");
    fetch(`/api/vaqtlar?joyId=${joyId}&xizmatId=${xizmatId}&sana=${sana}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => !bekor && setVaqtlar(d.vaqtlar ?? []))
      .catch(() => !bekor && setVaqtlar([]))
      .finally(() => !bekor && setYuklanmoqda(false));
    return () => {
      bekor = true;
    };
  }, [joyId, xizmatId, sana, qaytaYuklash]);

  useEffect(() => {
    if (vaqt) formaRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [vaqt]);

  const guruhlar = useMemo(() => {
    const g: Record<keyof typeof BOLAK_NOMI, VaqtVarianti[]> = { ERTALAB: [], KUNDUZI: [], KECHQURUN: [] };
    for (const v of vaqtlar ?? []) g[kunBolagi(v.vaqt)].push(v);
    return g;
  }, [vaqtlar]);

  const oy = sanaQismlar(sana);
  const surish = (yon: 1 | -1) => kunlarRef.current?.scrollBy({ left: yon * 240, behavior: "smooth" });
  const boshSoni = vaqtlar?.filter((v) => v.bosh).length ?? 0;

  if (!xizmatlar.length) {
    return <p className="text-sm text-xira">Bu joyda hozircha bron qilinadigan xizmat yo&apos;q.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Vaqt band qilish</h2>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-[4px] px-2.5 py-1 text-xs font-medium",
            darhol ? "bg-signal text-siyoh" : "border border-chiziq text-xira",
          )}
        >
          {darhol ? <Zap size={12} className="fill-current" /> : <Clock3 size={12} />}
          {DARAJA_BELGI[daraja]}
        </span>
      </div>

      {/* Xizmat tanlash */}
      <label className="relative flex items-center gap-3 rounded-[4px] border border-chiziq bg-sirt px-4 py-3">
        <Wrench size={18} className="shrink-0 text-xira" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{xizmat?.nom}</span>
          {xizmat && (
            <span className="block text-xs text-xira">
              {narxOraligi(xizmat.narxDan, xizmat.narxGacha)} · {davomiylik(xizmat.davomiylik)}
            </span>
          )}
        </span>
        <ChevronDown size={18} className="shrink-0 text-xira" />
        <select
          aria-label="Xizmat"
          value={xizmatId}
          onChange={(e) => setXizmatId(e.target.value)}
          className="absolute inset-0 cursor-pointer appearance-none opacity-0"
        >
          {xizmatlar.map((x) => (
            <option key={x.id} value={x.id}>
              {x.nom} — {narxOraligi(x.narxDan, x.narxGacha)}
            </option>
          ))}
        </select>
      </label>

      {/* Kalendar */}
      <div className="overflow-hidden rounded-[4px] border border-chiziq">
        <div className="flex items-center justify-between bg-fon px-3 py-2.5">
          <button type="button" onClick={() => surish(-1)} className="grid size-9 place-items-center rounded-[4px] bg-sirt shadow-karta" aria-label="Oldingi kunlar">
            <ArrowLeft size={16} />
          </button>
          <span className="text-sm font-semibold capitalize">
            {oy.oyToliq} {sana.slice(0, 4)}
          </span>
          <button type="button" onClick={() => surish(1)} className="grid size-9 place-items-center rounded-[4px] bg-sirt shadow-karta" aria-label="Keyingi kunlar">
            <ArrowRight size={16} />
          </button>
        </div>
        <div ref={kunlarRef} className="scroll-yashirin flex gap-2 overflow-x-auto border-b border-chiziq bg-fon px-3 pb-3">
          {kunlar.map((k) => {
            const q = sanaQismlar(k);
            const ochiq = ochiqKunlar.includes(haftaKuni(k));
            const tanlangan = k === sana;
            return (
              <button
                key={k}
                type="button"
                disabled={!ochiq}
                onClick={() => setSana(k)}
                aria-pressed={tanlangan}
                title={ochiq ? sanaMatn(k) : "Dam olish kuni"}
                className={cn(
                  "flex w-14 shrink-0 flex-col items-center rounded-[4px] border py-2 text-sm transition",
                  tanlangan
                    ? "border-siyoh bg-siyoh text-white"
                    : ochiq
                      ? "border-chiziq bg-sirt hover:border-siyoh/30"
                      : "border-transparent bg-transparent text-xira-2 line-through",
                )}
              >
                <span className={cn("text-xs", tanlangan ? "text-signal" : "text-xira")}>
                  {k === bugun ? "Bugun" : q.hafta}
                </span>
                <span className="text-base font-semibold">{q.kun}</span>
              </button>
            );
          })}
        </div>

        <div className="min-h-40 space-y-4 bg-sirt p-3">
          {daraja === "SOROV" && (
            <p className="flex gap-2 rounded-[4px] bg-sariq-och/60 p-3 text-xs text-sariq">
              <Info size={15} className="mt-0.5 shrink-0" />
              Bu joy jadval yuritmaydi. O&apos;zingizga qulay vaqtni so&apos;rang, joy 15 daqiqa ichida tasdiqlaydi yoki
              boshqa vaqt taklif qiladi.
            </p>
          )}
          {yuklanmoqda || vaqtlar === null ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-11 animate-pulse rounded-[4px] bg-fon" />
              ))}
            </div>
          ) : vaqtlar.length === 0 ? (
            <div className="flex flex-col items-center py-6 text-center text-sm text-xira">
              <CalendarX2 size={28} className="mb-2 text-xira-2" />
              Bu kunga bo&apos;sh vaqt qolmagan. Boshqa kunni tanlang.
            </div>
          ) : (
            <>
              {(Object.keys(BOLAK_NOMI) as (keyof typeof BOLAK_NOMI)[]).map((b) =>
                guruhlar[b].length ? (
                  <div key={b}>
                    <p className="mb-2 text-sm text-xira">{BOLAK_NOMI[b]}</p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {guruhlar[b].map((v) => (
                        <button
                          key={v.vaqt}
                          type="button"
                          disabled={!v.bosh}
                          onClick={() => setVaqt(v.vaqt)}
                          aria-pressed={vaqt === v.vaqt}
                          title={v.bosh ? undefined : "Band"}
                          className={cn(
                            "h-11 rounded-[4px] border text-sm font-medium transition",
                            vaqt === v.vaqt
                              ? "border-siyoh bg-signal text-siyoh"
                              : v.bosh
                                ? "border-chiziq bg-sirt hover:border-siyoh/40"
                                : "border-transparent bg-fon text-xira-2",
                          )}
                        >
                          {v.vaqt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null,
              )}
              {daraja !== "SOROV" && boshSoni === 0 && (
                <p className="text-center text-sm text-xira">Bu kun to&apos;liq band. Boshqa kunni tanlang.</p>
              )}
            </>
          )}
        </div>
      </div>

      {holat.xato && !vaqt && (
        <p className="rounded-[4px] bg-qizil-och p-3 text-sm text-qizil">{holat.xato}</p>
      )}

      {/* Kontakt ma'lumotlari */}
      {vaqt && xizmat && (
        <div ref={formaRef} className="scroll-mt-24">
          <form action={amal} className="space-y-3 rounded-[4px] border border-chiziq bg-sirt p-4">
            <input type="hidden" name="joyId" value={joyId} />
            <input type="hidden" name="xizmatId" value={xizmatId} />
            <input type="hidden" name="sana" value={sana} />
            <input type="hidden" name="vaqt" value={vaqt} />
            <div className="rounded-[4px] bg-fon p-3 text-sm">
              <p className="font-semibold">
                {sanaMatn(sana)}, {vaqt}
              </p>
              <p className="text-xira">
                {xizmat.nom} · {narxOraligi(xizmat.narxDan, xizmat.narxGacha)}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Maydon nom="ism" label="Ismingiz" xato={holat.maydonXatolari?.ism}>
                <input name="ism" required defaultValue={kontakt.ism} autoComplete="name" placeholder="Aziz" className={inputKlass} />
              </Maydon>
              <Maydon nom="telefon" label="Telefon" xato={holat.maydonXatolari?.telefon}>
                <input
                  name="telefon"
                  required
                  type="tel"
                  inputMode="tel"
                  defaultValue={kontakt.telefon}
                  autoComplete="tel"
                  placeholder="+998 90 123 45 67"
                  className={inputKlass}
                />
              </Maydon>
              <Maydon nom="mashina" label="Mashina" xato={holat.maydonXatolari?.mashina}>
                <input name="mashina" required defaultValue={kontakt.mashina} placeholder="Chevrolet Cobalt" className={inputKlass} />
              </Maydon>
              <Maydon nom="davlatRaqami" label="Davlat raqami (ixtiyoriy)">
                <input name="davlatRaqami" defaultValue={kontakt.davlatRaqami} placeholder="01 A 123 BC" className={inputKlass} />
              </Maydon>
            </div>
            <Maydon nom="izoh" label="Izoh (ixtiyoriy)" xato={holat.maydonXatolari?.izoh}>
              <textarea name="izoh" rows={2} maxLength={300} placeholder="Masalan: motor taqillayapti" className={textareaKlass} />
            </Maydon>
            {holat.xato && <p className="rounded-[4px] bg-qizil-och p-3 text-sm text-qizil">{holat.xato}</p>}
            {!mijozRolida && (
              <p className="rounded-[4px] bg-urgu-och p-3 text-sm text-urgu">
                Bron qilish uchun tepadagi test panelida «Mijoz» rolini tanlang.
              </p>
            )}
            <button
              disabled={yuborilmoqda || !mijozRolida}
              onClick={(e) => {
                const f = e.currentTarget.form;
                if (!f) return;
                const d = new FormData(f);
                try {
                  localStorage.setItem(
                    KONTAKT_KALIT,
                    JSON.stringify({
                      ism: d.get("ism"),
                      telefon: d.get("telefon"),
                      mashina: d.get("mashina"),
                      davlatRaqami: d.get("davlatRaqami"),
                    }),
                  );
                } catch {
                  /* saqlanmasa ham bron davom etadi */
                }
              }}
              className={tugma("asosiy", "lg", "w-full")}
            >
              {yuborilmoqda && <Loader2 size={18} className="animate-spin" />}
              {darhol ? "Band qilish" : "So'rov yuborish"}
            </button>
            <p className="text-center text-xs text-xira">Bron bepul. To&apos;lov joyida, xizmatdan keyin.</p>
          </form>
        </div>
      )}
    </div>
  );
}

function Maydon({ label, xato, children }: { nom: string; label: string; xato?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className={labelKlass}>{label}</span>
      {children}
      {xato && <span className="mt-1 block text-xs text-qizil">{xato}</span>}
    </label>
  );
}
