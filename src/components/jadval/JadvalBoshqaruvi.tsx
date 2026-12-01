"use client";

import { saqlabYubor } from "@/lib/forma";
import { useActionState, useState, useTransition } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import {
  ajratilganVaqtniOchir,
  ajratilganVaqtQosh,
  ishVaqtlariniSaqla,
  qadamniSaqla,
  resursFaolligi,
  resursniOchir,
  resursQosh,
} from "@/actions/hamkor";
import type { FormHolat } from "@/actions/bron";
import { HAFTA_KUNLARI, RESURS_TUR_NOMI } from "@/lib/matnlar";
import { inputAsos, tugma } from "@/components/ui";
import { cn } from "@/lib/cn";

function Xabar({ h }: { h: FormHolat }) {
  if (h.xato) return <p className="text-sm text-qizil">{h.xato}</p>;
  if (h.ok) return <p className="text-sm text-yashil">Saqlandi</p>;
  return null;
}

export function IshVaqtiFormasi({
  joyId,
  ishVaqtlari,
}: {
  joyId: string;
  ishVaqtlari: { haftaKuni: number; ochilish: string; yopilish: string }[];
}) {
  const [holat, amal, kutish] = useActionState<FormHolat, FormData>(ishVaqtlariniSaqla.bind(null, joyId), {});
  const [qatorlar, setQatorlar] = useState(() =>
    HAFTA_KUNLARI.map((_, i) => {
      const iv = ishVaqtlari.find((x) => x.haftaKuni === i + 1);
      return { ochiq: !!iv, ochilish: iv?.ochilish ?? "09:00", yopilish: iv?.yopilish ?? "19:00" };
    }),
  );
  const ozgartir = (i: number, q: Partial<(typeof qatorlar)[number]>) =>
    setQatorlar((r) => r.map((x, j) => (j === i ? { ...x, ...q } : x)));

  return (
    <form onSubmit={saqlabYubor(amal)} className="space-y-2">
      {qatorlar.map((q, i) => (
        <div key={i} className="flex flex-wrap items-center gap-3 rounded-xl px-1 py-1">
          <label className="flex w-36 items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              name={`ochiq_${i + 1}`}
              checked={q.ochiq}
              onChange={(e) => ozgartir(i, { ochiq: e.target.checked })}
              className="size-4 accent-siyoh"
            />
            <span className={q.ochiq ? "font-medium" : "text-xira"}>{HAFTA_KUNLARI[i]}</span>
          </label>
          {q.ochiq ? (
            <div className="flex items-center gap-2">
              <input type="time" name={`ochilish_${i + 1}`} value={q.ochilish} onChange={(e) => ozgartir(i, { ochilish: e.target.value })} className={inputAsos + " h-9 w-28"} />
              <span className="text-xira">–</span>
              <input type="time" name={`yopilish_${i + 1}`} value={q.yopilish} onChange={(e) => ozgartir(i, { yopilish: e.target.value })} className={inputAsos + " h-9 w-28"} />
            </div>
          ) : (
            <span className="text-sm text-xira">Dam olish kuni</span>
          )}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button disabled={kutish} className={tugma("asosiy", "sm")}>
          {kutish && <Loader2 size={14} className="animate-spin" />} Ish vaqtini saqlash
        </button>
        <button
          type="button"
          onClick={() => {
            const birinchi = qatorlar.find((q) => q.ochiq);
            if (birinchi) setQatorlar((r) => r.map((x) => (x.ochiq ? { ...x, ochilish: birinchi.ochilish, yopilish: birinchi.yopilish } : x)));
          }}
          className={tugma("shaffof", "sm")}
        >
          Birinchi kun vaqtini hammasiga qo&apos;llash
        </button>
        <Xabar h={holat} />
      </div>
    </form>
  );
}

export function QadamTanlash({ joyId, qadam, izoh }: { joyId: string; qadam: number; izoh: string }) {
  const [kutish, boshla] = useTransition();
  const [h, setH] = useState<FormHolat>({});
  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        defaultValue={qadam}
        onChange={(e) => boshla(async () => setH(await qadamniSaqla(joyId, Number(e.target.value))))}
        className={inputAsos + " h-9 w-40"}
      >
        {[15, 20, 30, 45, 60].map((q) => (
          <option key={q} value={q}>
            Har {q} daqiqa
          </option>
        ))}
      </select>
      <span className="text-sm text-xira">{izoh}</span>
      {kutish ? <Loader2 size={14} className="animate-spin" /> : <Xabar h={h} />}
    </div>
  );
}

export function AjratilganVaqtlar({ joyId, vaqtlar }: { joyId: string; vaqtlar: { id: string; vaqt: string; sigim: number }[] }) {
  const [kutish, boshla] = useTransition();
  const [h, setH] = useState<FormHolat>({});
  const [vaqt, setVaqt] = useState("");
  const [sigim, setSigim] = useState(1);
  return (
    <div className="space-y-4">
      {vaqtlar.length ? (
        <div className="flex flex-wrap gap-2">
          {vaqtlar.map((v) => (
            <span key={v.id} className="inline-flex items-center gap-2 rounded-xl border border-chiziq bg-sirt py-1.5 pl-3 pr-1.5 text-sm">
              <b className="tabular-nums">{v.vaqt}</b>
              <span className="text-xira">{v.sigim} ta mashina</span>
              <button
                onClick={() => boshla(async () => setH(await ajratilganVaqtniOchir(v.id)))}
                className="grid size-7 place-items-center rounded-lg text-xira hover:bg-qizil-och hover:text-qizil"
                aria-label={`${v.vaqt} ni o'chirish`}
              >
                <Trash2 size={14} />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-sm text-qizil">Hali vaqt belgilanmagan — mijozlar bron qila olmaydi.</p>
      )}
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm">
          <span className="mb-1 block text-xira">Vaqt</span>
          <input type="time" step={900} value={vaqt} onChange={(e) => setVaqt(e.target.value)} className={inputAsos + " h-9 w-32"} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-xira">Bir vaqtda nechta mashina</span>
          <input type="number" min={1} max={20} value={sigim} onChange={(e) => setSigim(Number(e.target.value))} className={inputAsos + " h-9 w-24"} />
        </label>
        <button
          disabled={kutish || !vaqt}
          onClick={() =>
            boshla(async () => {
              const r = await ajratilganVaqtQosh(joyId, vaqt, sigim);
              setH(r);
              if (r.ok) setVaqt("");
            })
          }
          className={tugma("asosiy", "sm")}
        >
          {kutish ? <Loader2 size={14} className="animate-spin" /> : <Plus size={15} />} Qo&apos;shish
        </button>
      </div>
      <Xabar h={h} />
    </div>
  );
}

export function Resurslar({
  joyId,
  resurslar,
}: {
  joyId: string;
  resurslar: { id: string; nom: string; tur: string; faol: boolean }[];
}) {
  const [kutish, boshla] = useTransition();
  const [h, setH] = useState<FormHolat>({});
  const [nom, setNom] = useState("");
  const [tur, setTur] = useState("BOKS");
  const faolSoni = resurslar.filter((r) => r.faol).length;
  return (
    <div className="space-y-4">
      <div className="divide-y divide-chiziq rounded-xl border border-chiziq">
        {resurslar.map((r) => (
          <div key={r.id} className="flex items-center gap-3 px-3 py-2.5">
            <span className={cn("flex-1 text-sm font-medium", !r.faol && "text-xira line-through")}>{r.nom}</span>
            <span className="text-xs text-xira">{RESURS_TUR_NOMI[r.tur as "BOKS" | "USTA"] ?? r.tur}</span>
            <button
              onClick={() => boshla(async () => setH(await resursFaolligi(r.id, !r.faol)))}
              role="switch"
              aria-checked={r.faol}
              aria-label={`${r.nom} faol`}
              className={cn("relative h-6 w-11 rounded-full transition", r.faol ? "bg-yashil" : "bg-chiziq")}
            >
              <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", r.faol ? "left-[22px]" : "left-0.5")} />
            </button>
            <button
              onClick={() => boshla(async () => setH(await resursniOchir(r.id)))}
              className="grid size-8 place-items-center rounded-lg text-xira hover:bg-qizil-och hover:text-qizil"
              aria-label={`${r.nom} ni o'chirish`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {!resurslar.length && <p className="px-3 py-3 text-sm text-xira">Boks yoki usta qo&apos;shilmagan — bir vaqtda bitta mashina deb hisoblanadi.</p>}
      </div>
      <p className="text-sm text-xira">
        Bir vaqtda <b className="text-siyoh">{faolSoni || 1}</b> ta mashina qabul qilinadi. Nofaol boks (ta&apos;mirda, usta ta&apos;tilda) bo&apos;sh vaqt
        hisobiga kirmaydi.
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder={`${resurslar.length + 1}-boks`} className={inputAsos + " h-9 w-40"} />
        <select value={tur} onChange={(e) => setTur(e.target.value)} className={inputAsos + " h-9 w-28"}>
          <option value="BOKS">Boks</option>
          <option value="USTA">Usta</option>
        </select>
        <button
          disabled={kutish}
          onClick={() =>
            boshla(async () => {
              const r = await resursQosh(joyId, nom || `${resurslar.length + 1}-${tur === "BOKS" ? "boks" : "usta"}`, tur);
              setH(r);
              if (r.ok) setNom("");
            })
          }
          className={tugma("asosiy", "sm")}
        >
          {kutish ? <Loader2 size={14} className="animate-spin" /> : <Plus size={15} />} Qo&apos;shish
        </button>
      </div>
      <Xabar h={h} />
    </div>
  );
}
