import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, CalendarX2, Phone, Scale } from "lucide-react";
import { BoshHolat, Karta, tugma } from "@/components/ui";
import { BronKartasi } from "@/components/bron/BronKartasi";
import { TelefonFormasi } from "@/components/bron/TelefonFormasi";
import { mijozTelefoniniUnut } from "@/actions/rol";
import { mijozBronlari } from "@/lib/sorovlar/bronlar";
import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { BAND_HOLATLAR, type Holat } from "@/lib/turlar";
import { toshkentHozir } from "@/lib/vaqt";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Mening bronlarim" };

export default async function MeningBronlarim({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  const f = await joriyFoydalanuvchi();

  if (!f.mijozTelefon) {
    return (
      <div className="mx-auto max-w-md px-4 pt-10">
        <h1 className="text-3xl font-medium tracking-tight">Bronlarim</h1>
        <Karta className="mt-6 p-5">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-fon">
              <Phone size={18} />
            </span>
            <div>
              <p className="font-semibold">Telefon raqamingizni kiriting</p>
              <p className="text-sm text-xira">Bron qilganda yozgan raqamingiz bo&apos;yicha topamiz</p>
            </div>
          </div>
          <TelefonFormasi />
          <p className="mt-3 text-center text-xs text-xira">Test uchun: +998 90 000 00 01</p>
        </Karta>
      </div>
    );
  }

  const bronlar = await mijozBronlari(f.mijozTelefon);
  const bugun = toshkentHozir().sana;
  const faol = bronlar
    .filter((b) => BAND_HOLATLAR.includes(b.holat as Holat) && b.sana >= bugun)
    .sort((a, b) => (a.sana + a.vaqt).localeCompare(b.sana + b.vaqt));
  const otgan = bronlar.filter((b) => !faol.includes(b));
  const tanlangan = tab === "otgan" ? "otgan" : "faol";
  const royxat = tanlangan === "faol" ? faol : otgan;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 md:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-medium tracking-tight md:text-4xl">Bronlarim</h1>
          <p className="mt-1 text-sm text-xira">{f.mijozTelefon}</p>
        </div>
        <form action={mijozTelefoniniUnut}>
          <button className={tugma("shaffof", "sm")}>Boshqa raqam</button>
        </form>
      </div>

      <div className="mt-5 rounded-karta bg-siyoh p-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-white/70">Faol bronlar</p>
            <p className="mt-1 text-4xl font-medium tabular-nums">{faol.length}</p>
          </div>
          <Link href="/joylar?darhol=1" className="rounded-full bg-white px-4 py-2 text-sm font-medium text-siyoh">
            Yangi bron
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link href={faol[0] ? `/bron/${faol[0].kod}` : "/joylar"} className="flex h-12 items-center justify-center gap-2 rounded-full bg-white/90 text-sm font-medium text-siyoh">
            <CalendarClock size={17} /> {faol[0] ? "Yaqin bron" : "Joy tanlash"}
          </Link>
          <Link href="/taqqoslash" className="flex h-12 items-center justify-center gap-2 rounded-full bg-white/90 text-sm font-medium text-siyoh">
            <Scale size={17} /> Taqqoslash
          </Link>
        </div>
      </div>

      <div className="mt-5 inline-flex rounded-full bg-sirt p-1">
        {[
          { k: "faol", nom: `Faol (${faol.length})` },
          { k: "otgan", nom: `Tarix (${otgan.length})` },
        ].map((t) => (
          <Link
            key={t.k}
            href={`/mening-bronlarim?tab=${t.k}`}
            className={cn(
              "rounded-full px-5 py-2 text-sm font-medium transition",
              tanlangan === t.k ? "bg-siyoh text-white" : "text-xira hover:text-siyoh",
            )}
          >
            {t.nom}
          </Link>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {royxat.length ? (
          royxat.map((b) => <BronKartasi key={b.id} bron={b} />)
        ) : (
          <BoshHolat
            belgi={<CalendarX2 size={36} />}
            sarlavha={tanlangan === "faol" ? "Faol bron yo'q" : "Tarix bo'sh"}
            matn="Joy tanlang va bo'sh vaqtni band qiling."
          >
            <Link href="/joylar" className={tugma("asosiy", "sm")}>
              Joylarni ko&apos;rish
            </Link>
          </BoshHolat>
        )}
      </div>
    </div>
  );
}
