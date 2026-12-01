"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scale, X } from "lucide-react";
import { taqqoslashTozala, useTaqqoslash } from "@/lib/taqqoslashStore";

/** Taqqoslashga joy qo'shilganda pastda chiqadigan panel */
export function TaqqoslashPaneli() {
  const r = useTaqqoslash();
  const yol = usePathname();
  if (!r.length || yol.startsWith("/taqqoslash") || yol.startsWith("/bron")) return null;
  return (
    <div className="fixed inset-x-0 bottom-20 z-30 flex justify-center px-4 md:bottom-6">
      <div className="flex items-center gap-3 rounded-[4px] bg-siyoh py-2 pl-4 pr-2 text-sm text-white shadow-suzuvchi">
        <Scale size={16} className="text-white/70" />
        <span>
          Taqqoslash: <b>{r.length}</b> / 3
        </span>
        <Link
          href={`/taqqoslash?j=${r.join(",")}`}
          className="rounded-[4px] bg-signal px-3.5 py-1.5 font-semibold text-siyoh"
        >
          {r.length < 2 ? "Yana tanlang" : "Solishtirish"}
        </Link>
        <button onClick={taqqoslashTozala} aria-label="Tozalash" className="grid size-8 place-items-center rounded-[4px] text-white/70 hover:bg-white/10">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
