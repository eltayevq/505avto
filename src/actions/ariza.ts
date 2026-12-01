"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { adminTalab } from "@/lib/testRejim";
import { telefonNormal } from "@/lib/format";
import { isTur, TUMANLAR } from "@/lib/turlar";
import { xatoMatni } from "@/lib/sorovlar/bronlar";
import { ARIZA_HOLATLARI } from "@/lib/ariza";

export type ArizaHolat = { ok?: boolean; xato?: string; maydonXatolari?: Record<string, string> };

const m = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function arizaYubor(_: ArizaHolat, fd: FormData): Promise<ArizaHolat> {
  try {
    const joyNomi = m(fd, "joyNomi").slice(0, 80);
    const tur = m(fd, "tur");
    const tuman = m(fd, "tuman");
    const manzil = m(fd, "manzil").slice(0, 160);
    const ism = m(fd, "ism").slice(0, 60);
    const telefon = telefonNormal(m(fd, "telefon"));
    const izoh = m(fd, "izoh").slice(0, 500) || null;
    const mx: Record<string, string> = {};
    if (joyNomi.length < 2) mx.joyNomi = "Joy nomini kiriting";
    if (!isTur(tur)) mx.tur = "Turini tanlang";
    if (!TUMANLAR.includes(tuman as never)) mx.tuman = "Tumanni tanlang";
    if (manzil.length < 3) mx.manzil = "Manzilni kiriting";
    if (ism.length < 2) mx.ism = "Ismingizni kiriting";
    if (!telefon) mx.telefon = "Telefon noto'g'ri. Masalan: +998 90 123 45 67";
    if (Object.keys(mx).length) return { maydonXatolari: mx };
    // Bir telefondan bir kunda ko'p ariza tushmasin
    const kecha = new Date(Date.now() - 24 * 3600 * 1000);
    const takror = await db.hamkorAriza.count({ where: { telefon: telefon!, yaratilgan: { gt: kecha } } });
    if (takror >= 3) return { xato: "Bu raqamdan bugun bir nechta ariza yuborilgan. Siz bilan tez orada bog'lanamiz." };
    await db.hamkorAriza.create({ data: { joyNomi, tur, tuman, manzil, ism, telefon: telefon!, izoh } });
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
}

export async function arizaHolatiniOrnat(id: string, holat: string) {
  try {
    await adminTalab();
    if (!ARIZA_HOLATLARI.includes(holat as never)) return { xato: "Noto'g'ri holat" };
    await db.hamkorAriza.update({ where: { id }, data: { holat } });
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
}
