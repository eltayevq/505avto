"use client";

import { saqlabYubor } from "@/lib/forma";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarX2, ChevronDown, Clock3, Info, Loader2, Wrench, Zap } from "lucide-react";
import { bronYarat, type FormHolat } from "@/actions/bron";
import { cn } from "@/lib/cn";
import { davomiylik, narxOraligi } from "@/lib/format";
import { DARAJA_BELGI } from "@/lib/matnlar";
import type { Daraja } from "@/lib/turlar";
import { haftaKuni, sanaQismlar, sanaQosh, sanaMatn } from "@/lib/vaqt";
import { kunBolagi, type VaqtVarianti } from "@/lib/bron/vaqtlar";
import Link from "next/link";
import { tugma } from "@/components/ui";

interface XizmatT {
  id: string;
  nom: string;
  narxDan: number;
  narxGacha: number | null;
  davomiylik: number;
}

const BOLAK_NOMI = { ERTALAB: "Ertalab", KUNDUZI: "Kunduzi", KECHQURUN: "Kechqurun" } as const;

export function BronFormasi({
  joyId,
  daraja,
  xizmatlar,
  ochiqKunlar,
  bugun,
  oldingaKun,
  boshlangichXizmat,
  mijozRolida,
  joySlug,
  profil,
}: {
  joyId: string;
  daraja: Daraja;
  xizmatlar: XizmatT[];
  ochiqKunlar: number[];
  bugun: string;
  oldingaKun: number;
  boshlangichXizmat?: string;
  /** Foydalanuvchi kirganmi (kirmagan bo'lsa avval SMS orqali kirish sahifasiga o'tadi) */
  mijozRolida: boolean;
  joySlug: string;
  /** To'ldirilgan profil bo'lsa — bron bir bosishda; aks holda alohida sahifaga o'tiladi */
  profil: { ism: string; telefon: string; mashina: string; davlatRaqami: string | null } | null;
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

  const xizmat = xizmatlar.find((x) => x.id === xizmatId);
  const darhol = daraja !== "SOROV";
  // Umumiy xato (masalan, vaqt band bo'lib qolgan) bo'lsa vaqtlar qayta yuklanadi
  const qaytaYuklash = holat.xato ? holat : null;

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
        <h2 className="text-[22px] font-medium tracking-tight">Vaqt tanlash</h2>
        <span
          className={cn(
            "inline-flex items-center gap-1 text-sm text-xira",
          )}
        >
          {darhol ? <Zap size={13} className="fill-siyoh text-siyoh" /> : <Clock3 size={13} />}
          {DARAJA_BELGI[daraja]}
        </span>
      </div>

      {/* Xizmat tanlash */}
      <label className="relative flex items-center gap-3 rounded-2xl bg-fon px-4 py-3">
        <Wrench size={18} className="shrink-0 text-xira" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px]">{xizmat?.nom}</span>
          {xizmat && (
            <span className="block text-sm text-xira">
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
      <div>
        <div className="flex items-center justify-between pb-3">
          <button type="button" onClick={() => surish(-1)} className="grid size-9 place-items-center rounded-full bg-fon" aria-label="Oldingi kunlar">
            <ArrowLeft size={16} />
          </button>
          <span className="text-[15px] capitalize">
            {oy.oyToliq} {sana.slice(0, 4)}
          </span>
          <button type="button" onClick={() => surish(1)} className="grid size-9 place-items-center rounded-full bg-fon" aria-label="Keyingi kunlar">
            <ArrowRight size={16} />
          </button>
        </div>
        <div ref={kunlarRef} className="scroll-yashirin flex gap-2 overflow-x-auto pb-1">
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
                  "flex w-14 shrink-0 flex-col items-center rounded-xl border py-2 text-sm transition",
                  tanlangan
                    ? "border-siyoh bg-fon text-siyoh"
                    : ochiq
                      ? "border-transparent bg-fon hover:border-chiziq"
                      : "border-transparent bg-transparent text-xira-2",
                )}
              >
                <span className="text-xs text-xira">
                  {k === bugun ? "Bugun" : q.hafta}
                </span>
                <span className="text-base">{q.kun}</span>
              </button>
            );
          })}
        </div>

        <div className="min-h-40 space-y-4 pt-4">
          {daraja === "SOROV" && (
            <p className="flex gap-2 text-sm text-xira">
              <Info size={15} className="mt-0.5 shrink-0" />
              Bu joy jadval yuritmaydi. O&apos;zingizga qulay vaqtni so&apos;rang, joy 15 daqiqa ichida tasdiqlaydi yoki
              boshqa vaqt taklif qiladi.
            </p>
          )}
          {yuklanmoqda || vaqtlar === null ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-11 animate-pulse rounded-xl bg-fon/60" />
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
                            "h-11 rounded-xl border text-[15px] tabular-nums transition",
                            vaqt === v.vaqt
                              ? "border-siyoh bg-siyoh text-white"
                              : v.bosh
                                ? "border-transparent bg-fon hover:border-chiziq"
                                : "border-transparent bg-transparent text-xira-2 line-through",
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
        <p className="rounded-xl bg-qizil-och p-3 text-sm text-qizil">{holat.xato}</p>
      )}

      {/* Vaqt tanlangach: pastda qotib turuvchi panel */}
      {vaqt && xizmat && (
        <>
          <div className="h-24 lg:hidden" aria-hidden />
          <div className="fixed inset-x-0 bottom-0 z-50 border-t border-chiziq bg-fon/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center gap-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px]">
                  {sanaMatn(sana, false)}, <span className="font-medium">{vaqt}</span>
                </p>
                <p className="truncate text-sm text-xira">
                  {xizmat.nom}
                  {profil && ` · ${profil.mashina}`}
                </p>
              </div>
              {!mijozRolida ? (
                <Link
                  href={`/kirish?sabab=bron&qayerga=${encodeURIComponent(`/bron-qilish?joy=${joySlug}&xizmat=${xizmatId}&sana=${sana}&vaqt=${vaqt}`)}`}
                  className={tugma("asosiy", "lg", "px-8")}
                >
                  {darhol ? "Band qilish" : "So'rov yuborish"}
                </Link>
              ) : profil ? (
                <form onSubmit={saqlabYubor(amal)}>
                  <input type="hidden" name="joyId" value={joyId} />
                  <input type="hidden" name="xizmatId" value={xizmatId} />
                  <input type="hidden" name="sana" value={sana} />
                  <input type="hidden" name="vaqt" value={vaqt} />
                  <input type="hidden" name="ism" value={profil.ism} />
                  <input type="hidden" name="telefon" value={profil.telefon} />
                  <input type="hidden" name="mashina" value={profil.mashina} />
                  <input type="hidden" name="davlatRaqami" value={profil.davlatRaqami ?? ""} />
                  <button disabled={yuborilmoqda} className={tugma("asosiy", "lg", "px-8")}>
                    {yuborilmoqda && <Loader2 size={18} className="animate-spin" />}
                    {darhol ? "Band qilish" : "So'rov yuborish"}
                  </button>
                </form>
              ) : (
                <Link
                  href={`/bron-qilish?joy=${joySlug}&xizmat=${xizmatId}&sana=${sana}&vaqt=${vaqt}`}
                  className={tugma("asosiy", "lg", "px-8")}
                >
                  {darhol ? "Band qilish" : "So'rov yuborish"}
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
