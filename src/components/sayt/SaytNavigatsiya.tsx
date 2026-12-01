"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck2, CalendarPlus, Home, LayoutList, Scale, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { tugma } from "@/components/ui";
import { useTaqqoslash } from "@/lib/taqqoslashStore";
import { Logo } from "./Logo";

const BANDLAR = [
  { href: "/", nom: "Bosh sahifa", qisqa: "Bosh", belgi: Home },
  { href: "/joylar", nom: "Joylar", qisqa: "Joylar", belgi: LayoutList },
  { href: "/taqqoslash", nom: "Taqqoslash", qisqa: "Taqqoslash", belgi: Scale },
  { href: "/mening-bronlarim", nom: "Bronlarim", qisqa: "Bronlarim", belgi: CalendarCheck2 },
];

function faolmi(yol: string, href: string) {
  if (href === "/") return yol === "/";
  return yol === href || yol.startsWith(href + "/");
}

/** Asfalt rangli yuqori panel */
export function SaytHeader() {
  const yol = usePathname();
  const taq = useTaqqoslash();
  return (
    <header className="sticky top-0 z-40 bg-asfalt text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Logo och />
        <nav className="hidden h-full items-stretch md:flex" aria-label="Asosiy menyu">
          {BANDLAR.map((b) => (
            <Link
              key={b.href}
              href={b.href}
              className={cn(
                "relative flex items-center px-4 text-sm font-semibold transition",
                faolmi(yol, b.href) ? "text-white after:absolute after:inset-x-4 after:bottom-0 after:h-[3px] after:bg-signal" : "text-white/60 hover:text-white",
              )}
            >
              {b.nom}
              {b.href === "/taqqoslash" && taq.length > 0 && (
                <span className="ml-1.5 rounded-[3px] bg-signal px-1.5 text-[11px] font-bold text-siyoh">{taq.length}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/joylar" className="grid size-10 place-items-center rounded-[4px] border border-white/20 md:hidden" aria-label="Qidirish">
            <Search size={18} />
          </Link>
          <Link href="/joylar?darhol=1" className={tugma("signal", "sm", "max-md:hidden")}>
            <CalendarPlus size={16} /> Bron qilish
          </Link>
        </div>
      </div>
    </header>
  );
}

/** Telefonda pastki menyu: ilovadagidek to'liq kenglikdagi panel */
export function PastkiMenyu() {
  const yol = usePathname();
  const taq = useTaqqoslash();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-white/10 bg-asfalt pb-[env(safe-area-inset-bottom)] text-white md:hidden"
      aria-label="Pastki menyu"
    >
      {BANDLAR.map((b) => {
        const faol = faolmi(yol, b.href);
        const B = b.belgi;
        return (
          <Link
            key={b.href}
            href={b.href}
            aria-current={faol ? "page" : undefined}
            className={cn(
              "relative flex flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-semibold",
              faol ? "text-signal before:absolute before:inset-x-5 before:top-0 before:h-[3px] before:bg-signal" : "text-white/60",
            )}
          >
            <B size={20} />
            {b.qisqa}
            {b.href === "/taqqoslash" && taq.length > 0 && (
              <span className="absolute right-[calc(50%-18px)] top-1.5 rounded-[3px] bg-signal px-1 text-[10px] font-bold leading-4 text-siyoh">
                {taq.length}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
