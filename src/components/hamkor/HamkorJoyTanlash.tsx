"use client";

import { useTransition } from "react";
import { hamkorJoyiniTanla } from "@/actions/kirish";

/** Bir nechta joyga ega hamkor (yoki admin) qaysi joy nomidan ishlashini tanlaydi */
export function HamkorJoyTanlash({ joylar, tanlangan }: { joylar: { id: string; nom: string }[]; tanlangan: string }) {
  const [kutish, boshla] = useTransition();
  return (
    <select
      aria-label="Joyni tanlash"
      value={tanlangan}
      disabled={kutish}
      onChange={(e) => boshla(() => hamkorJoyiniTanla(e.target.value))}
      className="h-9 w-full min-w-0 max-w-[14rem] rounded-xl max-sm:max-w-full border border-chiziq bg-fon px-3 text-sm"
    >
      {joylar.map((j) => (
        <option key={j.id} value={j.id}>
          {j.nom}
        </option>
      ))}
    </select>
  );
}
