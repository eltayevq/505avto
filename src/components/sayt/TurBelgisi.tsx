import { Droplets, Sparkles, Wrench } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Tur } from "@/lib/turlar";

const BELGILAR = { SERVIS: Wrench, MOYKA: Droplets, DETAILING: Sparkles } as const;
const RANG: Record<Tur, string> = {
  SERVIS: "bg-siyoh text-signal",
  MOYKA: "bg-siyoh text-signal",
  DETAILING: "bg-siyoh text-signal",
};

export function TurBelgisi({ tur, olcham = "md", className }: { tur: Tur; olcham?: "sm" | "md" | "lg"; className?: string }) {
  const B = BELGILAR[tur] ?? Wrench;
  const o = olcham === "sm" ? "size-8 rounded-[4px]" : olcham === "lg" ? "size-14 rounded-[4px]" : "size-11 rounded-[4px]";
  return (
    <span className={cn("grid shrink-0 place-items-center", o, RANG[tur], className)}>
      <B size={olcham === "sm" ? 16 : olcham === "lg" ? 26 : 20} />
    </span>
  );
}
