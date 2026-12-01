"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CalendarDays, ExternalLink, Inbox, MessageSquareText, Store, Users } from "lucide-react";
import { cn } from "@/lib/cn";

const BANDLAR = [
  { href: "/admin", nom: "Statistika", belgi: BarChart3 },
  { href: "/admin/joylar", nom: "Joylar", belgi: Store },
  { href: "/admin/bronlar", nom: "Bronlar", belgi: CalendarDays },
  { href: "/admin/sharhlar", nom: "Sharhlar", belgi: MessageSquareText },
  { href: "/admin/mijozlar", nom: "Mijozlar", belgi: Users },
  { href: "/admin/arizalar", nom: "Arizalar", belgi: Inbox },
];

export function AdminMenyu({ kechikkan, arizalar = 0 }: { kechikkan: number; arizalar?: number }) {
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
              "inline-flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
              faol ? "bg-fon text-siyoh" : "text-xira hover:text-siyoh",
            )}
          >
            <b.belgi size={18} />
            {b.nom}
            {b.href === "/admin/bronlar" && kechikkan > 0 && (
              <span className="ml-auto rounded-full bg-qizil px-1.5 text-[11px] text-white">{kechikkan}</span>
            )}
            {b.href === "/admin/arizalar" && arizalar > 0 && (
              <span className="ml-auto rounded-full bg-siyoh px-1.5 text-[11px] text-white">{arizalar}</span>
            )}
          </Link>
        );
      })}
      <Link href="/" className="inline-flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-xira hover:bg-fon hover:text-siyoh lg:mt-4">
        <ExternalLink size={18} /> Saytni ochish
      </Link>
    </nav>
  );
}
