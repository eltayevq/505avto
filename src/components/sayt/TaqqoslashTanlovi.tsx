"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Plus, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { TUR_NOMI } from "@/lib/matnlar";
import type { Tur } from "@/lib/turlar";
import {
  TAQQOSLASH_MAX,
  taqqoslashAlmashtir,
  useTaqqoslash,
} from "@/lib/taqqoslashStore";
import { TekshirilganBelgi } from "./TekshirilganBelgi";

// Oyna holati modul darajasida: tanlov o'zgarib jadval qayta chizilganda ham oyna yopilib qolmaydi
let ochiqHolat = false;
const tinglovchi = new Set<() => void>();
export function tanlovniYop() {
  setOchiq(false);
}
function setOchiq(v: boolean) {
  ochiqHolat = v;
  tinglovchi.forEach((t) => t());
}
function useOchiq() {
  return useSyncExternalStore(
    (t) => {
      tinglovchi.add(t);
      return () => tinglovchi.delete(t);
    },
    () => ochiqHolat,
    () => false,
  );
}

export type TanlovJoy = {
  slug: string;
  nom: string;
  tur: Tur;
  tuman: string;
  tekshirilgan: boolean;
};

/**
 * Taqqoslash sahifasining o'zida joy tanlash oynasi:
 * qatorni bosish joyni ro'yxatga qo'shadi/olib tashlaydi (joy sahifasiga o'tmaydi).
 */
export function TaqqoslashTanlovi({ joylar }: { joylar: TanlovJoy[] }) {
  const ochiq = useOchiq();
  const [q, setQ] = useState("");
  const tanlangan = useTaqqoslash();
  const toldi = tanlangan.length >= TAQQOSLASH_MAX;

  useEffect(() => {
    if (!ochiq) return;
    const eski = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOchiq(false);
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = eski;
      window.removeEventListener("keydown", esc);
    };
  }, [ochiq]);

  const s = q.trim().toLowerCase();
  const royxat = s
    ? joylar.filter((j) =>
        `${j.nom} ${j.tuman} ${TUR_NOMI[j.tur]}`.toLowerCase().includes(s),
      )
    : joylar;

  if (!ochiq) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 md:items-center"
      onClick={() => setOchiq(false)}
    >
      <div
        role="dialog"
        aria-label="Taqqoslash uchun joy tanlash"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-3xl bg-fon text-left md:rounded-3xl"
      >
        <div className="flex items-center justify-between px-5 pb-2 pt-5">
          <div>
            <p className="text-lg font-medium">Joy tanlang</p>
            <p className="text-sm text-xira">
              {tanlangan.length} / {TAQQOSLASH_MAX} tanlandi
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOchiq(false)}
            aria-label="Yopish"
            className="grid size-9 place-items-center rounded-full bg-sirt"
          >
            <X size={17} />
          </button>
        </div>
        <div className="px-5 py-2">
          <label className="flex h-11 items-center gap-2 rounded-xl bg-sirt px-3">
            <Search size={17} className="text-xira" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Joy nomi yoki tuman"
              className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-xira"
            />
          </label>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {royxat.map((j) => {
            const bor = tanlangan.includes(j.slug);
            const yopiq = !bor && toldi;
            return (
              <li key={j.slug}>
                <button
                  type="button"
                  disabled={yopiq}
                  aria-pressed={bor}
                  onClick={() => taqqoslashAlmashtir(j.slug)}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-sirt disabled:opacity-40"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-center gap-1">
                      <span className="truncate font-medium">{j.nom}</span>
                      {j.tekshirilgan && <TekshirilganBelgi olcham={16} />}
                    </span>
                    <span className="block truncate text-sm text-xira">
                      {TUR_NOMI[j.tur]} · {j.tuman}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full border",
                      bor
                        ? "border-siyoh bg-siyoh text-white"
                        : "border-chiziq",
                    )}
                  >
                    {bor && <Check size={14} />}
                  </span>
                </button>
              </li>
            );
          })}
          {royxat.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-xira">
              Hech narsa topilmadi
            </li>
          )}
        </ul>
        <div className="border-t border-chiziq p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => setOchiq(false)}
            className="h-12 w-full rounded-xl bg-siyoh text-[15px] font-medium text-white"
          >
            {tanlangan.length < 2 ? "Kamida 2 ta tanlang" : "Solishtirish"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Tanlov oynasini ochuvchi tugma (oynaning o'zi sahifada bir marta chiziladi) */
export function TanlovTugmasi({ katta }: { katta?: boolean }) {
  const tanlangan = useTaqqoslash();
  return (
    <button
      type="button"
      onClick={() => setOchiq(true)}
      className={cn(
        "flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-chiziq text-sm text-xira transition hover:text-siyoh",
        katta ? "py-10" : "h-full p-6",
      )}
    >
      <Plus size={20} />{" "}
      {tanlangan.length ? "Yana joy qo'shish" : "Joy tanlash"}
    </button>
  );
}
