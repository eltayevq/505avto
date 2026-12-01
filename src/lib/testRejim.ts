/**
 * TEST REJIMI. Login yo'q: rol va hamkor joyi cookie'da saqlanadi.
 * Haqiqiy autentifikatsiya qo'shilganda faqat shu faylni almashtirish kifoya —
 * barcha server action'lar joriyFoydalanuvchi() orqali ruxsatni tekshiradi.
 */
import { cookies } from "next/headers";
import { isRol, type Rol } from "./turlar";

export const ROL_COOKIE = "test_rol";
export const HAMKOR_JOY_COOKIE = "test_hamkor_joy";
export const MIJOZ_TEL_COOKIE = "mijoz_tel";

export interface Foydalanuvchi {
  rol: Rol;
  hamkorJoyId: string | null;
  mijozTelefon: string | null;
}

export async function joriyFoydalanuvchi(): Promise<Foydalanuvchi> {
  const c = await cookies();
  const r = c.get(ROL_COOKIE)?.value;
  return {
    rol: isRol(r) ? r : "MIJOZ",
    hamkorJoyId: c.get(HAMKOR_JOY_COOKIE)?.value || null,
    mijozTelefon: c.get(MIJOZ_TEL_COOKIE)?.value || null,
  };
}

export class RuxsatXatosi extends Error {
  constructor(xabar = "Bu amal uchun ruxsat yo'q") {
    super(xabar);
    this.name = "RuxsatXatosi";
  }
}

export async function adminTalab() {
  const f = await joriyFoydalanuvchi();
  if (f.rol !== "ADMIN") throw new RuxsatXatosi("Bu amal faqat admin uchun");
  return f;
}

/** Hamkor faqat o'z joyining ma'lumotlarini o'zgartira oladi. Admin hammasini. */
export async function joyEgasiTalab(joyId: string) {
  const f = await joriyFoydalanuvchi();
  if (f.rol === "ADMIN") return f;
  if (f.rol === "HAMKOR" && f.hamkorJoyId === joyId) return f;
  throw new RuxsatXatosi("Siz bu joy nomidan ishlay olmaysiz");
}
