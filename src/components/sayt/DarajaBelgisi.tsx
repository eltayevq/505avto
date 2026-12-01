import { Clock3, Zap } from "lucide-react";
import { Belgi } from "@/components/ui";
import { DARAJA_BELGI } from "@/lib/matnlar";
import type { Daraja } from "@/lib/turlar";

export function DarajaBelgisi({ daraja }: { daraja: Daraja }) {
  const darhol = daraja !== "SOROV";
  return (
    <Belgi rang={darhol ? "signal" : "chiziqli"}>
      {darhol ? <Zap size={12} className="fill-current" /> : <Clock3 size={12} />}
      {DARAJA_BELGI[daraja]}
    </Belgi>
  );
}
