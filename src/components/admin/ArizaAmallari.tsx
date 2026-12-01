"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { arizaHolatiniOrnat } from "@/actions/ariza";
import { ARIZA_HOLAT_NOMI, ARIZA_HOLATLARI, type ArizaHolati } from "@/lib/ariza";
import { inputKlass } from "@/components/ui";

export function ArizaHolatTanlash({ id, holat }: { id: string; holat: string }) {
  const [kutish, boshla] = useTransition();
  const [xato, setXato] = useState("");
  return (
    <span className="inline-flex items-center gap-2">
      <select
        aria-label="Ariza holati"
        defaultValue={holat}
        disabled={kutish}
        onChange={(e) => {
          const v = e.target.value;
          boshla(async () => {
            const r = await arizaHolatiniOrnat(id, v);
            setXato(r.xato ?? "");
          });
        }}
        className={`${inputKlass} h-9 w-auto text-sm`}
      >
        {ARIZA_HOLATLARI.map((h) => (
          <option key={h} value={h}>
            {ARIZA_HOLAT_NOMI[h as ArizaHolati]}
          </option>
        ))}
      </select>
      {kutish && <Loader2 size={15} className="animate-spin text-xira" />}
      {xato && <span className="text-xs text-qizil">{xato}</span>}
    </span>
  );
}
