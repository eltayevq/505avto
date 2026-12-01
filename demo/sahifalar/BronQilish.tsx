import { joyBatafsil, profilOl } from "../sorovlar";
import { useFoydalanuvchi } from "../foydalanuvchi";
import { useOmbor } from "../store";
import { isSana, isVaqt } from "@/lib/vaqt";
import { BronKontaktFormasi } from "@/components/bron/BronKontaktFormasi";
import { Topilmadi } from "@/components/sayt/Topilmadi";

export function BronQilish({ sp }: { sp: Record<string, string | undefined> }) {
  useOmbor();
  const f = useFoydalanuvchi();
  const joy = sp.joy ? joyBatafsil(sp.joy) : null;
  const xizmat = joy?.xizmatlar.find((x) => x.id === sp.xizmat);
  if (!joy || !joy.faol || !xizmat || !isSana(sp.sana) || !isVaqt(sp.vaqt)) return <Topilmadi />;
  const profil = f.mijozTelefon ? profilOl(f.mijozTelefon) : null;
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
