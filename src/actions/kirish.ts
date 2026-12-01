"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { adminParolniTekshir, chiqish, HAMKOR_JOY_COOKIE, joriyFoydalanuvchi, kodniTekshir, kodYubor } from "@/lib/auth";
import { xatoMatni } from "@/lib/sorovlar/bronlar";

export interface KirishHolat {
  bosqich?: "telefon" | "kod";
  telefon?: string;
  testKod?: string;
  xato?: string;
  /** Kod yuborilgan vaqt (qayta yuborish taymeri uchun) */
  yuborildi?: number;
}

const xavfsizManzil = (q: string) => (q.startsWith("/") && !q.startsWith("//") ? q : "/profil");

export async function kodSora(oldingi: KirishHolat, fd: FormData): Promise<KirishHolat> {
  try {
    const r = await kodYubor(String(fd.get("telefon") || ""));
    return { bosqich: "kod", telefon: r.telefon, testKod: r.testKod, yuborildi: Date.now() };
  } catch (e) {
    // Kod bosqichida qayta yuborish xato bersa — kod bosqichida qolamiz
    if (fd.get("bosqich") === "kod") return { ...oldingi, xato: xatoMatni(e) };
    return { bosqich: "telefon", telefon: String(fd.get("telefon") || ""), xato: xatoMatni(e) };
  }
}

export async function kodniTasdiqla(holat: KirishHolat, fd: FormData): Promise<KirishHolat> {
  const telefon = String(fd.get("telefon") || "");
  try {
    await kodniTekshir(telefon, String(fd.get("kod") || ""));
  } catch (e) {
    return { ...holat, bosqich: "kod", telefon, xato: xatoMatni(e) };
  }
  revalidatePath("/", "layout");
  redirect(xavfsizManzil(String(fd.get("qayerga") || "")));
}

export async function chiqishAmali() {
  await chiqish();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function adminParolKirit(_: { xato?: string }, fd: FormData): Promise<{ xato?: string }> {
  try {
    await adminParolniTekshir(String(fd.get("parol") || ""));
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  revalidatePath("/admin", "layout");
  redirect("/admin");
}

/** Hamkor panelida qaysi joy nomidan ishlashni tanlash (faqat o'z joylari; admin — istalgan) */
export async function hamkorJoyiniTanla(joyId: string) {
  const f = await joriyFoydalanuvchi();
  const ruxsat = f.hamkorJoylari.some((j) => j.id === joyId) || (f.adminmi && (await db.joy.count({ where: { id: joyId } })) > 0);
  if (!ruxsat) return;
  (await cookies()).set(HAMKOR_JOY_COOKIE, joyId, { path: "/", httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/hamkor", "layout");
}
