"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck2, Home, LayoutList, Scale, UserRound } from "lucide-react";
import { cn } from "@/lib/cn";
import { tugma } from "@/components/ui";
import { useTaqqoslash } from "@/lib/taqqoslashStore";
import { Logo } from "./Logo";

const BANDLAR = [
  { href: "/", nom: "Asosiy", belgi: Home },
  { href: "/joylar", nom: "Joylar", belgi: LayoutList },
  { href: "/taqqoslash", nom: "Taqqoslash", belgi: Scale },
  { href: "/mening-bronlarim", nom: "Bronlarim", belgi: CalendarCheck2 },
  { href: "/profil", nom: "Profil", belgi: UserRound },
];
// Telefonda 4 ta: taqqoslash yuqori menyuda va joy kartalarida qoladi
const PASTKI = BANDLAR.filter((b) => b.href !== "/profil");

function faolmi(yol: string, href: string) {
  if (href === "/") return yol === "/";
  return yol === href || yol.startsWith(href + "/");
}

export function SaytHeader() {
  const yol = usePathname();
  const taq = useTaqqoslash();
  return (
    <header className="sticky top-0 z-40 bg-fon/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex" aria-label="Asosiy menyu">
          {BANDLAR.map((b) => (
            <Link
              key={b.href}
              href={b.href}
              className={cn("text-[15px] transition", faolmi(yol, b.href) ? "text-siyoh" : "text-xira hover:text-siyoh")}
            >
              {b.nom}
              {b.href === "/taqqoslash" && taq.length > 0 && <span className="ml-1 text-xira">({taq.length})</span>}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/profil"
            aria-label="Profil"
            className={cn("grid size-10 place-items-center rounded-full md:hidden", faolmi(yol, "/profil") ? "bg-siyoh text-white" : "bg-sirt")}
          >
            <UserRound size={18} />
          </Link>
          <Link href="/joylar" className={tugma("asosiy", "sm", "max-md:hidden")}>
            Bron qilish
          </Link>
        </div>
      </div>
    </header>
  );
}

/** Telefonda pastki menyu: faol bo'lim oq kapsulada */
export function PastkiMenyu() {
  const yol = usePathname();
  const taq = useTaqqoslash();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden" aria-label="Pastki menyu">
      <div className="mx-auto grid max-w-sm grid-cols-4 gap-1 rounded-[22px] bg-sirt/95 p-1.5 backdrop-blur">
        {PASTKI.map((b) => {
          const faol = faolmi(yol, b.href);
          const B = b.belgi;
          return (
            <Link
              key={b.href}
              href={b.href}
              aria-current={faol ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] transition",
                faol ? "bg-fon text-siyoh" : "text-xira",
              )}
            >
              <B size={20} strokeWidth={faol ? 2 : 1.75} />
              {b.nom}
              {b.href === "/taqqoslash" && taq.length > 0 && (
                <span className="absolute right-3 top-1.5 grid size-4 place-items-center rounded-full bg-siyoh text-[9px] text-white">{taq.length}</span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
