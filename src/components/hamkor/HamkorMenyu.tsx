"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutDashboard, MessageSquareText, Settings2 } from "lucide-react";
import { cn } from "@/lib/cn";

const BANDLAR = [
  { href: "/hamkor", nom: "Bosh panel", belgi: LayoutDashboard },
  { href: "/hamkor/bronlar", nom: "Bronlar", belgi: CalendarDays },
  { href: "/hamkor/sozlamalar", nom: "Vaqt va jadval", belgi: Settings2 },
  { href: "/hamkor/sharhlar", nom: "Sharhlar", belgi: MessageSquareText },
];

export function HamkorMenyu() {
  const yol = usePathname();
  return (
    <nav className="scroll-yashirin -mb-px flex gap-1 overflow-x-auto">
      {BANDLAR.map((b) => {
        const faol = b.href === "/hamkor" ? yol === "/hamkor" : yol.startsWith(b.href);
        return (
          <Link
            key={b.href}
            href={b.href}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 border-b-2 px-3 pb-3 pt-1 text-sm font-medium transition",
              faol ? "border-signal text-white" : "border-transparent text-white/60 hover:text-white",
            )}
          >
            <b.belgi size={16} /> {b.nom}
          </Link>
        );
      })}
    </nav>
  );
}
