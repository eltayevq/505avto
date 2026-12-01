"use client";

import { useTransition } from "react";
import { FlaskConical, Loader2 } from "lucide-react";
import { hamkorJoyiniTanla, rolniTanla } from "@/actions/rol";
import { cn } from "@/lib/cn";
import type { Rol } from "@/lib/turlar";

const ROLLAR: { rol: Rol; nom: string }[] = [
  { rol: "MIJOZ", nom: "Mijoz" },
  { rol: "HAMKOR", nom: "Hamkor" },
  { rol: "ADMIN", nom: "Admin" },
];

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
    <div className="relative z-50 bg-siyoh text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 text-xs sm:text-sm">
        <span className="inline-flex items-center gap-1.5 text-white/70">
          <FlaskConical size={15} />
          <span>Test rejimi:</span>
        </span>
        <form
          action={(fd) => boshla(() => rolniTanla(fd))}
          className="inline-flex rounded-full bg-white/10 p-0.5"
        >
          {ROLLAR.map((r) => (
            <button
              key={r.rol}
              name="rol"
              value={r.rol}
              aria-pressed={rol === r.rol}
              className={cn(
                "rounded-full px-3 py-1 font-medium transition",
                rol === r.rol ? "bg-white text-siyoh" : "text-white/75 hover:text-white",
              )}
            >
              {r.nom}
            </button>
          ))}
        </form>
        {rol === "HAMKOR" && (
          <label className="inline-flex min-w-0 items-center gap-2">
            <span className="text-white/70">Joy:</span>
            <select
              value={hamkorJoyId ?? ""}
              onChange={(e) => boshla(() => hamkorJoyiniTanla(e.target.value))}
              className="max-w-[60vw] truncate rounded-full border-0 bg-white/10 py-1 pl-3 pr-8 text-white outline-none sm:max-w-xs [&>option]:text-siyoh"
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
        {kutish && <Loader2 size={15} className="animate-spin text-white/70" />}
      </div>
    </div>
  );
}
