import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/cn";

/** Platforma tekshirgan joy belgisi: ko'k fonli tasdiq belgisi */
export function TekshirilganBelgi({ olcham = 18, className }: { olcham?: number; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 align-[-0.12em]", className)} title="Tekshirilgan joy" aria-label="Tekshirilgan joy" role="img">
      <BadgeCheck size={olcham} className="fill-[#1d8cf8] text-white" strokeWidth={2.2} />
    </span>
  );
}
