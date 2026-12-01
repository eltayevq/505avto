"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { sharhgaJavob } from "@/actions/hamkor";
import { textareaKlass, tugma } from "@/components/ui";

export function SharhJavobi({ sharhId, javob }: { sharhId: string; javob: string | null }) {
  const [ochiq, setOchiq] = useState(false);
  const [matn, setMatn] = useState(javob ?? "");
  const [kutish, boshla] = useTransition();
  const [xato, setXato] = useState("");
  if (!ochiq) {
    return (
      <div className="mt-3">
        {javob && (
          <div className="mb-2 rounded-[4px] bg-fon p-3 text-sm">
            <p className="text-xs font-medium text-xira">Sizning javobingiz</p>
            <p className="mt-0.5">{javob}</p>
          </div>
        )}
        <button onClick={() => setOchiq(true)} className={tugma("ikkilamchi", "sm")}>
          {javob ? "Javobni tahrirlash" : "Javob yozish"}
        </button>
      </div>
    );
  }
  return (
    <div className="mt-3 space-y-2">
      <textarea value={matn} onChange={(e) => setMatn(e.target.value)} rows={2} maxLength={500} placeholder="Mijozga ochiq javob (saytda ko'rinadi)" className={textareaKlass} />
      <div className="flex gap-2">
        <button
          disabled={kutish}
          onClick={() =>
            boshla(async () => {
              const r = await sharhgaJavob(sharhId, matn);
              if (r.xato) setXato(r.xato);
              else setOchiq(false);
            })
          }
          className={tugma("asosiy", "sm")}
        >
          {kutish && <Loader2 size={14} className="animate-spin" />} Saqlash
        </button>
        <button onClick={() => setOchiq(false)} className={tugma("shaffof", "sm")}>
          Bekor
        </button>
      </div>
      {xato && <p className="text-sm text-qizil">{xato}</p>}
    </div>
  );
}
