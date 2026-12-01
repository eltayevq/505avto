import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { Karta } from "@/components/ui";
import { TelefonFormasi } from "@/components/bron/TelefonFormasi";
import { ProfilSahifasi } from "@/components/profil/ProfilSahifasi";
import { profilOl } from "@/lib/sorovlar/profil";
import { mijozBronlari } from "@/lib/sorovlar/bronlar";
import { joriyFoydalanuvchi } from "@/lib/testRejim";

export const metadata: Metadata = { title: "Profil" };

export default async function Profil({ params }: { params: Promise<{ bolim?: string[] }> }) {
  const bolim = (await params).bolim?.[0];
  const f = await joriyFoydalanuvchi();
  if (!f.mijozTelefon) {
    return (
      <div className="mx-auto max-w-md px-4 pt-10">
        <h1 className="text-4xl font-medium tracking-tight">Profil</h1>
        <Karta className="mt-6 p-5">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-fon">
              <Phone size={18} />
            </span>
            <p className="text-sm text-xira">Bron qilganda yozgan telefon raqamingizni kiriting</p>
          </div>
          <TelefonFormasi qayerga={bolim ? `/profil/${bolim}` : "/profil"} />
          <p className="mt-3 text-center text-xs text-xira">Test uchun: +998 90 000 00 01</p>
        </Karta>
      </div>
    );
  }
  const [profil, bronlar] = await Promise.all([profilOl(f.mijozTelefon), mijozBronlari(f.mijozTelefon)]);
  return (
    <ProfilSahifasi
      bolim={bolim}
      profil={profil}
      bronlar={bronlar.map((b) => ({ kod: b.kod, sana: b.sana, vaqt: b.vaqt, holat: b.holat, joyNomi: b.joy.nom, xizmat: b.xizmat.nom }))}
      statistika={{
        jami: bronlar.length,
        yakunlangan: bronlar.filter((b) => b.holat === "YAKUNLANDI").length,
        sharhlar: bronlar.filter((b) => b.sharh).length,
      }}
    />
  );
}
