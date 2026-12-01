import { otishMumkinmi } from "@/lib/bron/holat";
import { HOLAT_NOMI } from "@/lib/matnlar";
import type { Holat, Kim } from "@/lib/turlar";
import { joriy } from "../foydalanuvchi";
import { bronSaqlaD, ombor, yangiId, type BronD } from "../store";

export interface FormHolat {
  xato?: string;
  maydonXatolari?: Record<string, string>;
  ok?: boolean;
}

export class AmalXatosi extends Error {}

export function xatoMatni(e: unknown) {
  if (e instanceof AmalXatosi) return e.message;
  console.error(e);
  return "Saqlab bo'lmadi. Internet aloqasini tekshirib, qayta urinib ko'ring.";
}

export async function bajar(fn: () => Promise<unknown>): Promise<FormHolat> {
  try {
    await fn();
    return { ok: true };
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
}

export function adminTalab() {
  if (joriy().rol !== "ADMIN") throw new AmalXatosi("Bu amal faqat admin uchun");
}
export function joyEgasiTalab(joyId: string): Kim {
  const f = joriy();
  if (f.rol === "ADMIN") return "ADMIN";
  if (f.rol === "HAMKOR" && f.hamkorJoyId === joyId) return "HAMKOR";
  throw new AmalXatosi("Siz bu joy nomidan ishlay olmaysiz");
}

export function bronTop(id: string): BronD {
  const b = ombor().bronlar.find((x) => x.id === id);
  if (!b) throw new AmalXatosi("Bron topilmadi");
  return b;
}

export async function holatniOzgartir(opts: { bronId: string; yangi: Holat; kim: Kim; izoh?: string | null; qoshimcha?: Partial<BronD> }) {
  const bron = bronTop(opts.bronId);
  const eski = bron.holat as Holat;
  if (!otishMumkinmi(eski, opts.yangi, opts.kim)) {
    throw new AmalXatosi(`«${HOLAT_NOMI[eski]}» holatidagi bronni «${HOLAT_NOMI[opts.yangi]}» holatiga o'tkazib bo'lmaydi`);
  }
  const birinchiJavob = opts.kim === "HAMKOR" && eski === "KUTILMOQDA" && !bron.javobBerilgan;
  const hozir = new Date();
  await bronSaqlaD({
    ...bron,
    ...opts.qoshimcha,
    holat: opts.yangi,
    javobBerilgan: birinchiJavob ? hozir : bron.javobBerilgan,
    yangilangan: hozir,
    tarix: [...bron.tarix, { id: yangiId("t"), holat: opts.yangi, kim: opts.kim, izoh: opts.izoh || null, vaqt: hozir }],
  });
}
