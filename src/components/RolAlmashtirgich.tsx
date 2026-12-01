"use client";

import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import { hamkorJoyiniTanla, rolniTanla } from "@/actions/rol";
import { cn } from "@/lib/cn";
import type { Rol } from "@/lib/turlar";

const ROLLAR: { rol: Rol; nom: string }[] = [
  { rol: "MIJOZ", nom: "Mijoz" },
  { rol: "HAMKOR", nom: "Hamkor" },
  { rol: "ADMIN", nom: "Admin" },
];

/** Test rejimi paneli: ta'mirlash lentasi ko'rinishida */
export function RolAlmashtirgich({
  rol,
  hamkorJoyId,
  joylar,
}: {
  rol: Rol;
  hamkorJoyId: string | null;
  joylar: { id: string; nom: string; faol: boolean }[];
}) {
  const [kutish, boshla] = useTransition();

  return (
    <div className="relative z-50 flex bg-signal text-siyoh">
      <div className="lenta w-3 shrink-0 sm:w-8" aria-hidden />
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-1.5 text-xs sm:text-sm">
        <span className="font-bold">Test rejimi</span>
        <form action={(fd) => boshla(() => rolniTanla(fd))} className="inline-flex overflow-hidden rounded-[4px] border border-siyoh">
          {ROLLAR.map((r) => (
            <button
              key={r.rol}
              name="rol"
              value={r.rol}
              aria-pressed={rol === r.rol}
              className={cn(
                "border-l border-siyoh px-3 py-0.5 font-semibold transition first:border-l-0",
                rol === r.rol ? "bg-siyoh text-signal" : "hover:bg-black/10",
              )}
            >
              {r.nom}
            </button>
          ))}
        </form>
        {rol === "HAMKOR" && (
          <label className="inline-flex min-w-0 items-center gap-2">
            <span>Joy:</span>
            <select
              value={hamkorJoyId ?? ""}
              onChange={(e) => boshla(() => hamkorJoyiniTanla(e.target.value))}
              className="max-w-[60vw] truncate rounded-[4px] border border-siyoh bg-transparent py-0.5 pl-2 pr-7 font-semibold outline-none sm:max-w-xs"
            >
              {joylar.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nom}
                  {j.faol ? "" : " (nofaol)"}
                </option>
              ))}
            </select>
          </label>
        )}
        {kutish && <Loader2 size={15} className="animate-spin" />}
      </div>
      <div className="lenta w-3 shrink-0 sm:w-8" aria-hidden />
    </div>
  );
}
