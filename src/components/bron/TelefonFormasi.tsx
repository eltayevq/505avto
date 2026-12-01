"use client";

import { saqlabYubor } from "@/lib/forma";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { mijozTelefoniniSaqla } from "@/actions/rol";
import { inputKlass, tugma } from "@/components/ui";

export function TelefonFormasi({ qayerga }: { qayerga?: string }) {
  const [holat, amal, kutish] = useActionState(mijozTelefoniniSaqla, {} as { xato?: string });
  return (
    <form onSubmit={saqlabYubor(amal)} className="space-y-3">
      {qayerga && <input type="hidden" name="qayerga" value={qayerga} />}
      <input name="telefon" type="tel" inputMode="tel" required placeholder="+998 90 123 45 67" className={inputKlass} />
      {holat?.xato && <p className="text-sm text-qizil">{holat.xato}</p>}
      <button disabled={kutish} className={tugma("asosiy", "md", "w-full")}>
        {kutish && <Loader2 size={16} className="animate-spin" />} Bronlarni ko&apos;rsatish
      </button>
    </form>
  );
}
