"use client";

import { saqlabYubor } from "@/lib/forma";
import { useActionState, useState, useTransition } from "react";
import { Check, Loader2, Star, X } from "lucide-react";
import { bronniBekorQil, sharhQoldir, taklifniQabulQil, taklifniRadEt, type FormHolat } from "@/actions/bron";
import { cn } from "@/lib/cn";
import { textareaKlass, tugma } from "@/components/ui";

export function TaklifJavobi({ kod }: { kod: string }) {
  const [kutish, boshla] = useTransition();
  const [xato, setXato] = useState("");
  const bajar = (f: (k: string) => Promise<FormHolat>) =>
    boshla(async () => {
      const r = await f(kod);
      setXato(r.xato ?? "");
    });
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button disabled={kutish} onClick={() => bajar(taklifniQabulQil)} className={tugma("asosiy")}>
          {kutish ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Qabul qilaman
        </button>
        <button disabled={kutish} onClick={() => bajar(taklifniRadEt)} className={tugma("ikkilamchi")}>
          <X size={16} /> Rad etaman
        </button>
      </div>
      {xato && <p className="mt-2 text-sm text-qizil">{xato}</p>}
    </div>
  );
}

export function BekorQilish({ kod }: { kod: string }) {
  const [ochiq, setOchiq] = useState(false);
  const [sabab, setSabab] = useState("");
  const [kutish, boshla] = useTransition();
  const [xato, setXato] = useState("");
  if (!ochiq)
    return (
      <button onClick={() => setOchiq(true)} className={tugma("shaffof", "sm")}>
        Bronni bekor qilish
      </button>
    );
  return (
    <div className="w-full space-y-2 rounded-2xl border border-chiziq p-3">
      <p className="text-sm font-medium">Bronni bekor qilasizmi?</p>
      <textarea
        value={sabab}
        onChange={(e) => setSabab(e.target.value)}
        rows={2}
        maxLength={200}
        placeholder="Sababi (ixtiyoriy)"
        className={textareaKlass}
      />
      <div className="flex gap-2">
        <button
          disabled={kutish}
          onClick={() =>
            boshla(async () => {
              const r = await bronniBekorQil(kod, sabab);
              setXato(r.xato ?? "");
            })
          }
          className={tugma("xavfli", "sm")}
        >
          {kutish && <Loader2 size={14} className="animate-spin" />} Ha, bekor qilish
        </button>
        <button onClick={() => setOchiq(false)} className={tugma("ikkilamchi", "sm")}>
          Yo&apos;q
        </button>
      </div>
      {xato && <p className="text-sm text-qizil">{xato}</p>}
    </div>
  );
}

const BAHO_MATN = ["", "Yomon", "Qoniqarsiz", "O'rtacha", "Yaxshi", "A'lo"];

export function SharhFormasi({ kod }: { kod: string }) {
  const [holat, amal, kutish] = useActionState<FormHolat, FormData>(sharhQoldir, {});
  const [baho, setBaho] = useState(0);
  const [ustida, setUstida] = useState(0);
  return (
    <form onSubmit={saqlabYubor(amal)} className="space-y-3">
      <input type="hidden" name="kod" value={kod} />
      <input type="hidden" name="baho" value={baho} />
      <div className="flex items-center gap-3">
        <div className="flex" onMouseLeave={() => setUstida(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setBaho(i)}
              onMouseEnter={() => setUstida(i)}
              aria-label={`${i} yulduz`}
              className="p-1"
            >
              <Star
                size={28}
                className={cn(
                  "transition",
                  i <= (ustida || baho) ? "fill-siyoh text-siyoh" : "fill-sirt-2 text-sirt-2",
                )}
              />
            </button>
          ))}
        </div>
        <span className="text-sm text-xira">{BAHO_MATN[ustida || baho]}</span>
      </div>
      <textarea
        name="matn"
        rows={3}
        maxLength={1000}
        required
        placeholder="Xizmat sifati, vaqtga rioya qilish, narx haqida yozing..."
        className={textareaKlass}
      />
      {holat.maydonXatolari?.matn && <p className="text-sm text-qizil">{holat.maydonXatolari.matn}</p>}
      {holat.xato && <p className="text-sm text-qizil">{holat.xato}</p>}
      <button disabled={kutish || !baho} className={tugma("asosiy")}>
        {kutish && <Loader2 size={16} className="animate-spin" />} Sharhni yuborish
      </button>
    </form>
  );
}
