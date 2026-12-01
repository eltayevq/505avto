"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck2, CalendarPlus, Home, LayoutList, Scale, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { tugma } from "@/components/ui";
import { useTaqqoslash } from "@/lib/taqqoslashStore";
import { Logo } from "./Logo";

const BANDLAR = [
  { href: "/", nom: "Bosh sahifa", belgi: Home },
  { href: "/joylar", nom: "Joylar", belgi: LayoutList },
  { href: "/taqqoslash", nom: "Taqqoslash", belgi: Scale },
  { href: "/mening-bronlarim", nom: "Bronlarim", belgi: CalendarCheck2 },
];

function faolmi(yol: string, href: string) {
  if (href === "/") return yol === "/";
  return yol === href || yol.startsWith(href + "/");
}

export function SaytHeader() {
  const yol = usePathname();
  const taq = useTaqqoslash();
  return (
    <header className="sticky top-0 z-40 border-b border-chiziq/70 bg-fon/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Asosiy menyu">
          {BANDLAR.map((b) => (
            <Link
              key={b.href}
              href={b.href}
              className={cn(
                "relative rounded-full px-4 py-2 text-sm font-medium transition",
                faolmi(yol, b.href) ? "bg-sirt text-siyoh shadow-karta" : "text-xira hover:text-siyoh",
              )}
            >
              {b.nom}
              {b.href === "/taqqoslash" && taq.length > 0 && (
                <span className="ml-1.5 rounded-full bg-urgu px-1.5 text-[11px] text-white">{taq.length}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/joylar" className="grid size-10 place-items-center rounded-full bg-sirt shadow-karta md:hidden" aria-label="Qidirish">
            <Search size={18} />
          </Link>
          <Link href="/joylar" className={tugma("asosiy", "sm", "max-md:hidden")}>
            <CalendarPlus size={16} /> Bron qilish
          </Link>
        </div>
      </div>
    </header>
  );
}

/** Telefonda pastda suzib turadigan menyu */
export function PastkiMenyu() {
  const yol = usePathname();
  const taq = useTaqqoslash();
  return (
    <nav
      className="fixed inset-x-0 bottom-4 z-40 flex items-center justify-center gap-3 px-4 md:hidden"
      aria-label="Pastki menyu"
    >
      <div className="flex items-center gap-1 rounded-full bg-sirt/95 p-1.5 shadow-suzuvchi backdrop-blur">
        {BANDLAR.map((b) => {
          const faol = faolmi(yol, b.href);
          const B = b.belgi;
          return (
            <Link
              key={b.href}
              href={b.href}
              aria-label={b.nom}
              aria-current={faol ? "page" : undefined}
              className={cn(
                "relative flex h-11 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition",
                faol ? "bg-siyoh text-white" : "text-xira",
              )}
            >
              <B size={19} />
              {faol && <span className="max-w-[90px] truncate">{b.nom}</span>}
              {b.href === "/taqqoslash" && taq.length > 0 && !faol && (
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-urgu" />
              )}
            </Link>
          );
        })}
      </div>
      <Link
        href="/joylar?darhol=1"
        aria-label="Bron qilish"
        className="gradient-fab grid size-14 shrink-0 place-items-center rounded-full text-white shadow-suzuvchi"
      >
        <CalendarPlus size={22} />
      </Link>
    </nav>
  );
}
