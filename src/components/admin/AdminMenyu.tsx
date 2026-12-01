"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CalendarDays, ExternalLink, MessageSquareText, Store, Users } from "lucide-react";
import { cn } from "@/lib/cn";

const BANDLAR = [
  { href: "/admin", nom: "Statistika", belgi: BarChart3 },
  { href: "/admin/joylar", nom: "Joylar", belgi: Store },
  { href: "/admin/bronlar", nom: "Bronlar", belgi: CalendarDays },
  { href: "/admin/sharhlar", nom: "Sharhlar", belgi: MessageSquareText },
  { href: "/admin/mijozlar", nom: "Mijozlar", belgi: Users },
];

export function AdminMenyu({ kechikkan }: { kechikkan: number }) {
  const yol = usePathname();
  return (
    <nav className="scroll-yashirin flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label="Admin menyusi">
      {BANDLAR.map((b) => {
        const faol = b.href === "/admin" ? yol === "/admin" : yol.startsWith(b.href);
        return (
          <Link
            key={b.href}
            href={b.href}
            className={cn(
              "inline-flex shrink-0 items-center gap-3 rounded-[4px] px-3 py-2.5 text-sm font-medium transition",
              faol ? "bg-signal text-siyoh" : "text-white/65 hover:bg-white/10 hover:text-white",
            )}
          >
            <b.belgi size={18} />
            {b.nom}
            {b.href === "/admin/bronlar" && kechikkan > 0 && (
              <span className="ml-auto rounded-[4px] bg-qizil px-1.5 text-[11px] text-white">{kechikkan}</span>
            )}
          </Link>
        );
      })}
      <Link href="/" className="inline-flex shrink-0 items-center gap-3 rounded-[4px] px-3 py-2.5 text-sm font-medium text-white/65 hover:bg-white/10 hover:text-white lg:mt-4">
        <ExternalLink size={18} /> Saytni ochish
      </Link>
    </nav>
  );
}
