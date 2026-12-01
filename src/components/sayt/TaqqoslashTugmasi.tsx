"use client";

import { useState } from "react";
import { Check, Scale } from "lucide-react";
import { cn } from "@/lib/cn";
import { taqqoslashAlmashtir, useTaqqoslash } from "@/lib/taqqoslashStore";

export function TaqqoslashTugmasi({ slug, matnli, className }: { slug: string; matnli?: boolean; className?: string }) {
  const r = useTaqqoslash();
  const [xabar, setXabar] = useState("");
  const tanlangan = r.includes(slug);
  return (
    <span className={cn("relative z-10 inline-flex", className)}>
      <button
        type="button"
        onClick={() => {
          const n = taqqoslashAlmashtir(slug);
          if (n === "toldi") {
            setXabar("Ko'pi bilan 3 ta joy");
            setTimeout(() => setXabar(""), 2000);
          }
        }}
        aria-pressed={tanlangan}
        title={tanlangan ? "Taqqoslashdan olib tashlash" : "Taqqoslashga qo'shish"}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-full text-sm font-medium transition",
          matnli ? "h-11 px-4" : "size-9",
          tanlangan ? "bg-siyoh text-white ring-2 ring-white" : "bg-fon text-xira ring-2 ring-white hover:text-siyoh",
        )}
      >
        {tanlangan ? <Check size={16} /> : <Scale size={16} />}
        {matnli && (tanlangan ? "Taqqoslashda" : "Taqqoslash")}
      </button>
      {xabar && (
        <span className="absolute right-0 top-full mt-1 whitespace-nowrap rounded-lg bg-siyoh px-2 py-1 text-xs text-white">
          {xabar}
        </span>
      )}
    </span>
  );
}
