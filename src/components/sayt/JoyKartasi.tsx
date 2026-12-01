import Link from "next/link";
import { ArrowRight, MapPin, ShieldCheck } from "lucide-react";
import { Karta, Reyting } from "@/components/ui";
import { narx } from "@/lib/format";
import type { JoyKartaT } from "@/lib/sorovlar/joylar";
import { cn } from "@/lib/cn";
import { TurBelgisi } from "./TurBelgisi";
import { DarajaBelgisi } from "./DarajaBelgisi";
import { TaqqoslashTugmasi } from "./TaqqoslashTugmasi";

export function JoyKartasi({ joy, className }: { joy: JoyKartaT; className?: string }) {
  return (
    <Karta className={cn("group relative flex min-w-0 flex-col p-4 transition hover:shadow-suzuvchi", className)}>
      <Link href={`/joylar/${joy.slug}`} className="absolute inset-0 z-0 rounded-karta" aria-label={joy.nom} />
      <div className="flex items-start gap-3">
        <TurBelgisi tur={joy.tur} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-semibold">{joy.nom}</h3>
            {joy.tekshirilgan && (
              <ShieldCheck size={16} className="shrink-0 text-urgu" aria-label="Tekshirilgan" />
            )}
          </div>
          <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-xira">
            <MapPin size={13} className="shrink-0" />
            <span className="truncate">
              {joy.tuman} · {joy.manzil}
            </span>
          </p>
        </div>
        <TaqqoslashTugmasi slug={joy.slug} />
      </div>

      <div className="my-3 h-px bg-chiziq" />

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Reyting ortacha={joy.reyting.ortacha} soni={joy.reyting.soni} />
        <DarajaBelgisi daraja={joy.bronDarajasi} />
      </div>
      <p className="mt-2.5 line-clamp-1 text-sm text-xira">{joy.xizmatlar.join(" · ")}</p>

      <div className="mt-auto flex items-end justify-between pt-4">
        <div>
          {joy.minNarx != null && (
            <p className="text-sm">
              <span className="text-xira">dan </span>
              <span className="font-semibold">{narx(joy.minNarx)}</span>
            </p>
          )}
          {joy.bronSoni > 0 && <p className="text-xs text-xira">{joy.bronSoni} marta xizmat ko&apos;rsatilgan</p>}
        </div>
        <span className="grid size-9 place-items-center rounded-[4px] border border-chiziq transition group-hover:border-signal group-hover:bg-signal">
          <ArrowRight size={16} />
        </span>
      </div>
    </Karta>
  );
}
