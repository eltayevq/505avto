import Link from "next/link";
import { Star } from "lucide-react";
import { narx } from "@/lib/format";
import { TUR_NOMI } from "@/lib/matnlar";
import type { JoyKartaT } from "@/lib/sorovlar/joylar";
import { cn } from "@/lib/cn";
import { reytingRangi } from "@/lib/reyting";
import { TaqqoslashTugmasi } from "./TaqqoslashTugmasi";
import { TekshirilganBelgi } from "./TekshirilganBelgi";

/** Joy kartasi: nom, so'ng uch ustunda asosiy ko'rsatkichlar (yorliq + qiymat) */
export function JoyKartasi({ joy, className }: { joy: JoyKartaT; className?: string }) {
  const darhol = joy.bronDarajasi !== "SOROV";
  return (
    <div className={cn("group relative flex min-w-0 flex-col rounded-karta bg-sirt p-5 transition hover:bg-sirt-2", className)}>
      <Link href={`/joylar/${joy.slug}`} className="absolute inset-0 z-0 rounded-karta" aria-label={joy.nom} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex min-w-0 items-center gap-1.5 text-[17px] font-medium">
            <span className="truncate">{joy.nom}</span>
            {joy.tekshirilgan && <TekshirilganBelgi />}
          </h3>
          <p className="mt-0.5 truncate text-sm text-xira">
            {TUR_NOMI[joy.tur]} · {joy.tuman}
          </p>
        </div>
        <TaqqoslashTugmasi slug={joy.slug} />
      </div>

      <div className="mt-5 grid grid-cols-3 text-sm">
        <div className="min-w-0 pr-3">
          <p className="text-xira">reyting</p>
          <p className={cn("mt-0.5 flex items-center gap-1", reytingRangi(joy.reyting.ortacha).raqam)}>
            {joy.reyting.soni ? (
              <>
                {joy.reyting.ortacha?.toFixed(1)} <Star size={12} className={reytingRangi(joy.reyting.ortacha).yulduz} />
              </>
            ) : (
              "—"
            )}
          </p>
        </div>
        <div className="min-w-0 border-l border-chiziq px-3">
          <p className="text-xira">narx, dan</p>
          <p className="mt-0.5 truncate">{joy.minNarx != null ? narx(joy.minNarx).replace(" so'm", "") : "—"}</p>
        </div>
        <div className="min-w-0 border-l border-chiziq pl-3">
          <p className="text-xira">tasdiq</p>
          <p className="mt-0.5 truncate">{darhol ? "darhol" : "15 daqiqa"}</p>
        </div>
      </div>
    </div>
  );
}
