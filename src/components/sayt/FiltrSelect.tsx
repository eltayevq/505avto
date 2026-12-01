"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

/** URL parametrini o'zgartiradigan ochiladigan ro'yxat */
export function FiltrSelect({
  nom,
  qiymat,
  variantlar,
  belgi,
  className,
}: {
  nom: string;
  qiymat: string;
  variantlar: { qiymat: string; nom: string }[];
  belgi?: React.ReactNode;
  className?: string;
}) {
  const router = useRouter();
  const yol = usePathname();
  const sp = useSearchParams();
  const [kutish, boshla] = useTransition();
  return (
    <label
      className={cn(
        "relative inline-flex h-10 items-center gap-2 rounded-[4px] border border-chiziq bg-sirt pl-3.5 pr-9 text-sm",
        kutish && "opacity-60",
        className,
      )}
    >
      {belgi}
      <select
        value={qiymat}
        onChange={(e) => {
          const p = new URLSearchParams(sp.toString());
          if (e.target.value) p.set(nom, e.target.value);
          else p.delete(nom);
          boshla(() => router.push(`${yol}${p.size ? `?${p}` : ""}`, { scroll: false }));
        }}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
        aria-label={nom}
      >
        {variantlar.map((v) => (
          <option key={v.qiymat} value={v.qiymat}>
            {v.nom}
          </option>
        ))}
      </select>
      <span className="pointer-events-none truncate">{variantlar.find((v) => v.qiymat === qiymat)?.nom}</span>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 text-xira" />
    </label>
  );
}
