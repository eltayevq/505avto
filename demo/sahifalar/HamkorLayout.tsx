import Link from "next/link";
import { ExternalLink, Store } from "lucide-react";
import { useFoydalanuvchi } from "../foydalanuvchi";
import { joyTop } from "../sorovlar";
import { useOmbor } from "../store";
import { rolniTanla } from "@/actions/rol";
import { Belgi, Karta, tugma } from "@/components/ui";
import { Logo } from "@/components/sayt/Logo";
import { HamkorMenyu } from "@/components/hamkor/HamkorMenyu";
import { DARAJA_NOMI, TUR_NOMI } from "@/lib/matnlar";
import type { Daraja, Tur } from "@/lib/turlar";

export function HamkorLayout({ children }: { children: React.ReactNode }) {
  useOmbor();
  const f = useFoydalanuvchi();
  const joy = joyTop(f.hamkorJoyId);

  if (f.rol !== "HAMKOR" || !joy) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <Karta className="p-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-[4px] bg-fon">
            <Store size={22} />
          </span>
          <h1 className="mt-4 text-xl font-semibold">Hamkor paneli</h1>
          <p className="mt-1 text-sm text-xira">
            Bu bo&apos;lim ustaxona va moykalar uchun. Test rejimida «Hamkor» rolini tanlang.
          </p>
          <form action={rolniTanla} className="mt-5">
            <input type="hidden" name="rol" value="HAMKOR" />
            <button className={tugma("asosiy", "md", "w-full")}>Hamkor sifatida kirish</button>
          </form>
        </Karta>
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-16">
      <header className="bg-asfalt text-white">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex items-center gap-3">
              <Logo href="/hamkor" och />
              <span className="h-6 w-px bg-white/20" />
              <div>
                <p className="text-xs text-white/60">Hamkor paneli · {TUR_NOMI[joy.tur as Tur]}</p>
                <p className="font-semibold leading-tight">{joy.nom}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Belgi rang="signal">{DARAJA_NOMI[joy.bronDarajasi as Daraja]}</Belgi>
              {!joy.faol && <Belgi rang="qizil">Saytda ko&apos;rinmaydi</Belgi>}
              <Link href={`/joylar/${joy.slug}`} className={tugma("signal", "sm")}>
                <ExternalLink size={14} /> Saytda
              </Link>
            </div>
          </div>
          <HamkorMenyu />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-6">{children}</main>
    </div>
  );
}
