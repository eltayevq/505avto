import { Droplets, Sparkles, Wrench } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Tur } from "@/lib/turlar";

const BELGILAR = { SERVIS: Wrench, MOYKA: Droplets, DETAILING: Sparkles } as const;
const RANG: Record<Tur, string> = {
  SERVIS: "bg-[#fff1e6] text-[#c2410c]",
  MOYKA: "bg-[#e6f4ff] text-[#0369a1]",
  DETAILING: "bg-[#f3ecff] text-[#7c3aed]",
};

export function TurBelgisi({ tur, olcham = "md", className }: { tur: Tur; olcham?: "sm" | "md" | "lg"; className?: string }) {
  const B = BELGILAR[tur] ?? Wrench;
  const o = olcham === "sm" ? "size-8 rounded-full" : olcham === "lg" ? "size-14 rounded-full" : "size-11 rounded-full";
  return (
    <span className={cn("grid shrink-0 place-items-center", o, RANG[tur], className)}>
      <B size={olcham === "sm" ? 16 : olcham === "lg" ? 26 : 20} />
    </span>
  );
}
