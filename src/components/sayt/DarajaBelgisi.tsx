import { Clock3, Zap } from "lucide-react";
import { DARAJA_BELGI } from "@/lib/matnlar";
import type { Daraja } from "@/lib/turlar";
import { cn } from "@/lib/cn";

/** Tasdiqlanish turi: ingichka chegarali kichik yorliq */
export function DarajaBelgisi({ daraja, className }: { daraja: Daraja; className?: string }) {
  const darhol = daraja !== "SOROV";
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-chiziq px-2.5 py-1 text-xs leading-none text-siyoh", className)}>
      {darhol ? <Zap size={12} className="fill-siyoh" /> : <Clock3 size={12} />}
      {DARAJA_BELGI[daraja]}
    </span>
  );
}
