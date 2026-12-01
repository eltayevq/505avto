import Link from "next/link";
import { MapPin, ShieldCheck, Star, Zap } from "lucide-react";
import { Karta } from "@/components/ui";
import { narx } from "@/lib/format";
import type { JoyKartaT } from "@/lib/sorovlar/joylar";
import { cn } from "@/lib/cn";
import { TurBelgisi } from "./TurBelgisi";
import { TaqqoslashTugmasi } from "./TaqqoslashTugmasi";

/** Joy kartasi: yuqorida nom va narx, ingichka chiziq, pastda xizmatlar va manzil */
export function JoyKartasi({ joy, className }: { joy: JoyKartaT; className?: string }) {
  const darhol = joy.bronDarajasi !== "SOROV";
  return (
    <Karta className={cn("group relative flex min-w-0 flex-col p-4 transition hover:bg-white/80", className)}>
      <Link href={`/joylar/${joy.slug}`} className="absolute inset-0 z-0 rounded-karta" aria-label={joy.nom} />
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-1.5">
          <h3 className="truncate text-[17px] font-semibold">{joy.nom}</h3>
          {joy.tekshirilgan && <ShieldCheck size={15} className="shrink-0 text-urgu" aria-label="Tekshirilgan" />}
        </div>
        <div className="flex shrink-0 items-center gap-2 pt-0.5">
          {darhol ? (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-yashil-och px-2 py-0.5 text-[11px] font-medium text-yashil">
              <Zap size={11} className="fill-current" /> Darhol
            </span>
          ) : (
            <span className="rounded-full bg-sariq-och px-2 py-0.5 text-[11px] font-medium text-sariq">15 daq</span>
          )}
        </div>
      </div>

      <div className="my-3 h-px bg-chiziq" />

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px]">{joy.xizmatlar.slice(0, 2).join(", ")}</p>
          <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-xira">
            <MapPin size={14} className="shrink-0" />
            <span className="truncate">
              {joy.tuman}, {joy.manzil}
            </span>
          </p>
          <p className="mt-1 flex items-center gap-1 overflow-hidden whitespace-nowrap text-sm text-xira">
            {joy.reyting.soni ? (
              <>
                <Star size={13} className="fill-amber-400 text-amber-400" />
                <span className="font-medium text-siyoh">{joy.reyting.ortacha?.toFixed(1)}</span>
                <span>({joy.reyting.soni})</span>
              </>
            ) : (
              "Hali sharh yo'q"
            )}
            {joy.minNarx != null && <span className="truncate">· dan {narx(joy.minNarx)}</span>}
          </p>
        </div>
        <div className="flex shrink-0 items-center -space-x-1.5">
          <TaqqoslashTugmasi slug={joy.slug} />
          <TurBelgisi tur={joy.tur} olcham="sm" className="rounded-full ring-2 ring-white" />
        </div>
      </div>
    </Karta>
  );
}
