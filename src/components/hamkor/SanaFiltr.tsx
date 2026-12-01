"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { inputAsos } from "@/components/ui";

export function SanaFiltr({ qiymat }: { qiymat: string }) {
  const router = useRouter();
  const yol = usePathname();
  const sp = useSearchParams();
  const ornat = (v: string) => {
    const p = new URLSearchParams(sp.toString());
    if (v) p.set("sana", v);
    else p.delete("sana");
    router.push(`${yol}${p.size ? `?${p}` : ""}`);
  };
  return (
    <div className="flex items-center gap-2">
      <input type="date" value={qiymat} onChange={(e) => ornat(e.target.value)} className={inputAsos + " h-9 w-44"} aria-label="Sana" />
      {qiymat && (
        <button onClick={() => ornat("")} className="grid size-9 place-items-center rounded-[4px] bg-sirt text-xira" aria-label="Sanani tozalash">
          <X size={15} />
        </button>
      )}
    </div>
  );
}
