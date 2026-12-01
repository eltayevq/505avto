import { telefonNormal } from "@/lib/format";
import { isRol } from "@/lib/turlar";
import { joriy, ornat } from "../foydalanuvchi";
import { navigate } from "../router";
import { ombor } from "../store";

export async function rolniTanla(fd: FormData) {
  const rol = fd.get("rol");
  if (!isRol(rol)) return;
  let hamkorJoyId = joriy().hamkorJoyId;
  if (rol === "HAMKOR") {
    const joylar = [...ombor().joylar].sort((a, b) => a.nom.localeCompare(b.nom));
    const tanlangan = String(fd.get("joyId") || hamkorJoyId || "");
    hamkorJoyId = joylar.find((j) => j.id === tanlangan)?.id ?? joylar[0]?.id ?? null;
  }
  ornat({ rol, hamkorJoyId });
  const qayerga = String(fd.get("qayerga") || "");
  navigate(qayerga.startsWith("/") ? qayerga : rol === "ADMIN" ? "/admin" : rol === "HAMKOR" ? "/hamkor" : "/");
}

export async function hamkorJoyiniTanla(joyId: string) {
  if (!ombor().joylar.some((j) => j.id === joyId)) return;
  ornat({ rol: "HAMKOR", hamkorJoyId: joyId });
  navigate("/hamkor");
}

export async function mijozTelefoniniSaqla(_: unknown, fd: FormData) {
  const tel = telefonNormal(String(fd.get("telefon") || ""));
  if (!tel) return { xato: "Telefon raqami noto'g'ri. Masalan: +998 90 123 45 67" };
  ornat({ mijozTelefon: tel });
  const qayerga = String(fd.get("qayerga") || "");
  navigate(qayerga.startsWith("/") ? qayerga : "/mening-bronlarim");
  return {};
}

export async function mijozTelefoniniUnut() {
  ornat({ mijozTelefon: null });
}
