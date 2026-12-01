import type { Metadata } from "next";
import { joyBatafsil } from "@/lib/sorovlar/joylar";
import { profilOl } from "@/lib/sorovlar/profil";
import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { isSana, isVaqt } from "@/lib/vaqt";
import { BronKontaktFormasi } from "@/components/bron/BronKontaktFormasi";
import { Topilmadi } from "@/components/sayt/Topilmadi";

export const metadata: Metadata = { title: "Bron qilish" };

export default async function BronQilish({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const f = await joriyFoydalanuvchi();
  const joy = sp.joy ? await joyBatafsil(sp.joy) : null;
  const xizmat = joy?.xizmatlar.find((x) => x.id === sp.xizmat);
  if (!joy || !joy.faol || !xizmat || !isSana(sp.sana) || !isVaqt(sp.vaqt)) return <Topilmadi />;
  const profil = f.mijozTelefon ? await profilOl(f.mijozTelefon) : null;
  return (
    <BronKontaktFormasi
      joy={{ id: joy.id, slug: joy.slug, nom: joy.nom, manzil: joy.manzil, tuman: joy.tuman, darhol: joy.bronDarajasi !== "SOROV" }}
      xizmat={{ id: xizmat.id, nom: xizmat.nom, narxDan: xizmat.narxDan, narxGacha: xizmat.narxGacha, davomiylik: xizmat.davomiylik }}
      sana={sp.sana!}
      vaqt={sp.vaqt!}
      boshlangich={{
        ism: profil?.ism ?? "",
        telefon: f.mijozTelefon ?? "",
        mashina: (profil?.mashinalar.find((m) => m.raqam) ?? profil?.mashinalar[0])?.model ?? "",
        davlatRaqami: (profil?.mashinalar.find((m) => m.raqam) ?? profil?.mashinalar[0])?.raqam ?? "",
      }}
      mijozRolida={f.rol === "MIJOZ"}
    />
  );
}
