import { Droplets, Sparkles, Wrench } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Tur } from "@/lib/turlar";

const BELGILAR = { SERVIS: Wrench, MOYKA: Droplets, DETAILING: Sparkles } as const;

/** Joy turi belgisi: monoxrom doira */
export function TurBelgisi({ tur, olcham = "md", className }: { tur: Tur; olcham?: "sm" | "md" | "lg"; className?: string }) {
  const B = BELGILAR[tur] ?? Wrench;
  const o = olcham === "sm" ? "size-8" : olcham === "lg" ? "size-14" : "size-11";
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-full bg-fon text-siyoh", o, className)}>
      <B size={olcham === "sm" ? 15 : olcham === "lg" ? 24 : 19} strokeWidth={1.75} />
    </span>
  );
}
