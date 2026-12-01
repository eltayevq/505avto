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
    <div className="relative z-50 border-b border-chiziq bg-sirt text-xira">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-1.5 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <FlaskConical size={13} />
          <span>Test rejimi:</span>
        </span>
        <form
          action={(fd) => boshla(() => rolniTanla(fd))}
          className="inline-flex rounded-[10px] bg-sirt-2 p-0.5"
        >
          {ROLLAR.map((r) => (
            <button
              key={r.rol}
              name="rol"
              value={r.rol}
              aria-pressed={rol === r.rol}
              className={cn(
                "rounded-lg px-2.5 py-0.5 transition",
                rol === r.rol ? "bg-fon text-siyoh" : "hover:text-siyoh",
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
              className="max-w-[60vw] truncate rounded-lg border-0 bg-sirt-2 py-0.5 pl-2 pr-7 text-siyoh outline-none sm:max-w-xs"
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
    </div>
  );
}
