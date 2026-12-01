/**
 * Kirish tizimi: telefon + SMS kod. Sessiya httpOnly cookie'da, bazada faqat token xeshi.
 *
 * Rollar telefon raqamiga qarab aniqlanadi:
 *  - har bir kirgan foydalanuvchi — mijoz;
 *  - JoyHamkor jadvalida joyga biriktirilgan raqam — o'sha joy(lar) hamkori;
 *  - ADMIN_TELEFONLAR (vergul bilan) dagi raqam — admin.
 *    ADMIN_PAROL o'rnatilgan bo'lsa (SMS test rejimida majburiy) admin panelga parol bilan ham kiriladi.
 */
import "server-only";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { db } from "./db";
import { telefonNormal } from "./format";
import { smsTestRejimi, smsYubor } from "./sms";
import { BRAND_NAME } from "@/config/brand";
import type { Rol } from "./turlar";

export const SESSIYA_COOKIE = "sessiya";
export const HAMKOR_JOY_COOKIE = "hamkor_joy";
const SESSIYA_KUN = 60;
const KOD_DAQIQA = 5;
const MAX_URINISH = 5;

const sir = () => process.env.SESSIYA_SIRI || process.env.DATABASE_URL || "mahalliy-sir";
const xesh = (s: string) => createHash("sha256").update(`${sir()}:${s}`).digest("hex");

export function adminTelefonlari(): string[] {
  return (process.env.ADMIN_TELEFONLAR || "")
    .split(",")
    .map((t) => telefonNormal(t.trim()))
    .filter((t): t is string => !!t);
}

/** Admin uchun parol talab qilinadimi: ADMIN_PAROL o'rnatilgan bo'lsa — ha */
export function adminParolBor() {
  return !!process.env.ADMIN_PAROL;
}

export class RuxsatXatosi extends Error {
  constructor(xabar = "Bu amal uchun ruxsat yo'q") {
    super(xabar);
    this.name = "RuxsatXatosi";
  }
}

export class KirishXatosi extends Error {
  constructor(xabar: string) {
    super(xabar);
    this.name = "KirishXatosi";
  }
}

async function ipManzil() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || null;
}

// ---------------- SMS kod ----------------

export async function kodYubor(telefonKirish: string): Promise<{ telefon: string; testKod?: string }> {
  const telefon = telefonNormal(telefonKirish);
  if (!telefon) throw new KirishXatosi("Telefon raqami noto'g'ri. Masalan: +998 90 123 45 67");
  const ip = await ipManzil();
  const hozir = Date.now();
  const [oxirgi, soatlik, ipSoatlik] = await Promise.all([
    db.smsKod.findFirst({ where: { telefon }, orderBy: { yaratilgan: "desc" } }),
    db.smsKod.count({ where: { telefon, yaratilgan: { gt: new Date(hozir - 3600_000) } } }),
    ip ? db.smsKod.count({ where: { ip, yaratilgan: { gt: new Date(hozir - 3600_000) } } }) : Promise.resolve(0),
  ]);
  if (oxirgi && hozir - oxirgi.yaratilgan.getTime() < 60_000) {
    const qoldi = Math.ceil((60_000 - (hozir - oxirgi.yaratilgan.getTime())) / 1000);
    throw new KirishXatosi(`Yangi kodni ${qoldi} soniyadan keyin so'rash mumkin`);
  }
  if (soatlik >= 5) throw new KirishXatosi("Bu raqamga juda ko'p kod so'raldi. 1 soatdan keyin urinib ko'ring.");
  if (ipSoatlik >= 20) throw new KirishXatosi("Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring.");

  const kod = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await db.smsKod.create({
    data: { telefon, kodXesh: xesh(`${telefon}:${kod}`), muddat: new Date(hozir + KOD_DAQIQA * 60_000), ip },
  });
  if (smsTestRejimi()) return { telefon, testKod: kod };
  try {
    await smsYubor(telefon, `${BRAND_NAME}: kirish kodi ${kod}. Kodni hech kimga bermang.`);
  } catch {
    throw new KirishXatosi("SMS yuborib bo'lmadi. Birozdan keyin qayta urinib ko'ring.");
  }
  return { telefon };
}

export async function kodniTekshir(telefonKirish: string, kodKirish: string) {
  const telefon = telefonNormal(telefonKirish);
  const kod = kodKirish.replace(/\D/g, "");
  if (!telefon || kod.length !== 6) throw new KirishXatosi("6 xonali kodni kiriting");
  const yozuv = await db.smsKod.findFirst({ where: { telefon, ishlatildi: false }, orderBy: { yaratilgan: "desc" } });
  if (!yozuv || yozuv.muddat < new Date()) throw new KirishXatosi("Kod eskirgan. Yangi kod so'rang.");
  if (yozuv.urinish >= MAX_URINISH) throw new KirishXatosi("Urinishlar tugadi. Yangi kod so'rang.");
  const togri = timingSafeEqual(Buffer.from(yozuv.kodXesh), Buffer.from(xesh(`${telefon}:${kod}`)));
  if (!togri) {
    await db.smsKod.update({ where: { id: yozuv.id }, data: { urinish: { increment: 1 } } });
    const qoldi = MAX_URINISH - yozuv.urinish - 1;
    throw new KirishXatosi(qoldi > 0 ? `Kod noto'g'ri. Yana ${qoldi} ta urinish qoldi.` : "Kod noto'g'ri. Yangi kod so'rang.");
  }
  await db.smsKod.update({ where: { id: yozuv.id }, data: { ishlatildi: true } });

  const token = randomBytes(32).toString("base64url");
  await db.sessiya.create({
    data: { tokenXesh: xesh(token), telefon, muddat: new Date(Date.now() + SESSIYA_KUN * 86400_000) },
  });
  (await cookies()).set(SESSIYA_COOKIE, token, {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSIYA_KUN * 86400,
  });
  return telefon;
}

export async function chiqish() {
  const c = await cookies();
  const token = c.get(SESSIYA_COOKIE)?.value;
  if (token) await db.sessiya.deleteMany({ where: { tokenXesh: xesh(token) } });
  c.delete(SESSIYA_COOKIE);
  c.delete(HAMKOR_JOY_COOKIE);
}

export async function adminParolniTekshir(parol: string) {
  const f = await joriyFoydalanuvchi();
  if (!f.sessiyaId || !f.adminRaqam) throw new RuxsatXatosi();
  const kutilgan = process.env.ADMIN_PAROL || "";
  const a = Buffer.from(xesh(parol));
  const b = Buffer.from(xesh(kutilgan));
  if (!kutilgan || !timingSafeEqual(a, b)) throw new KirishXatosi("Parol noto'g'ri");
  await db.sessiya.update({ where: { id: f.sessiyaId }, data: { adminTasdiqlangan: true } });
}

// ---------------- Joriy foydalanuvchi ----------------

export interface Foydalanuvchi {
  /** Eng yuqori huquq: ADMIN > HAMKOR > MIJOZ (kirmagan ham MIJOZ) */
  rol: Rol;
  kirgan: boolean;
  telefon: string | null;
  /** Mijoz sifatidagi telefon (kirgan foydalanuvchining raqami) */
  mijozTelefon: string | null;
  sessiyaId: string | null;
  /** Raqam admin ro'yxatida bor */
  adminRaqam: boolean;
  /** Admin panelga kira oladi (raqam + kerak bo'lsa parol) */
  adminmi: boolean;
  /** Admin raqami, lekin parol hali kiritilmagan */
  adminParolKerak: boolean;
  /** Raqamga biriktirilgan joylar */
  hamkorJoylari: { id: string; nom: string }[];
  /** Hamkor panelida tanlangan joy (admin istalgan joyni tanlay oladi) */
  hamkorJoyId: string | null;
}

export const joriyFoydalanuvchi = cache(async (): Promise<Foydalanuvchi> => {
  const c = await cookies();
  const token = c.get(SESSIYA_COOKIE)?.value;
  const sessiya = token ? await db.sessiya.findUnique({ where: { tokenXesh: xesh(token) } }) : null;
  if (!sessiya || sessiya.muddat < new Date()) {
    return { rol: "MIJOZ", kirgan: false, telefon: null, mijozTelefon: null, sessiyaId: null, adminRaqam: false, adminmi: false, adminParolKerak: false, hamkorJoylari: [], hamkorJoyId: null };
  }
  const telefon = sessiya.telefon;
  const adminRaqam = adminTelefonlari().includes(telefon);
  // SMS test rejimida kodni har kim ko'radi — shuning uchun admin uchun parol majburiy
  const parolShart = adminParolBor() || smsTestRejimi();
  const adminmi = adminRaqam && (!parolShart || (adminParolBor() && sessiya.adminTasdiqlangan));
  const hamkorJoylari = (
    await db.joyHamkor.findMany({ where: { telefon }, include: { joy: { select: { id: true, nom: true } } }, orderBy: { yaratilgan: "asc" } })
  ).map((h) => h.joy);
  const tanlangan = c.get(HAMKOR_JOY_COOKIE)?.value || null;
  let hamkorJoyId: string | null = null;
  if (tanlangan && hamkorJoylari.some((j) => j.id === tanlangan)) hamkorJoyId = tanlangan;
  else if (tanlangan && adminmi && (await db.joy.count({ where: { id: tanlangan } }))) hamkorJoyId = tanlangan;
  else hamkorJoyId = hamkorJoylari[0]?.id ?? null;
  // Admin o'zi hamkor bo'lmasa ham hamkor panelini ko'ra oladi: birinchi joy tanlanadi
  if (!hamkorJoyId && adminmi) hamkorJoyId = (await db.joy.findFirst({ orderBy: { nom: "asc" }, select: { id: true } }))?.id ?? null;
  return {
    rol: adminmi ? "ADMIN" : hamkorJoylari.length ? "HAMKOR" : "MIJOZ",
    kirgan: true,
    telefon,
    mijozTelefon: telefon,
    sessiyaId: sessiya.id,
    adminRaqam,
    adminmi,
    adminParolKerak: adminRaqam && !adminmi,
    hamkorJoylari,
    hamkorJoyId,
  };
});

export async function kirishTalab() {
  const f = await joriyFoydalanuvchi();
  if (!f.kirgan) throw new RuxsatXatosi("Avval telefon raqamingiz bilan kiring");
  return f;
}

export async function adminTalab() {
  const f = await joriyFoydalanuvchi();
  if (!f.adminmi) throw new RuxsatXatosi("Bu amal faqat admin uchun");
  return f;
}

/** Hamkor faqat o'ziga biriktirilgan joyni boshqaradi. Admin hammasini. */
export async function joyEgasiTalab(joyId: string) {
  const f = await joriyFoydalanuvchi();
  if (f.hamkorJoylari.some((j) => j.id === joyId)) return { ...f, kim: "HAMKOR" as const };
  if (f.adminmi) return { ...f, kim: "ADMIN" as const };
  throw new RuxsatXatosi("Siz bu joy nomidan ishlay olmaysiz");
}
