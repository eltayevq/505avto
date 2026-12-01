/**
 * Bron holatlari va kim qaysi holatga o'tkaza olishi.
 *
 *  KUTILMOQDA ──► TASDIQLANDI ──► JARAYONDA ──► YAKUNLANDI
 *      │   │           │  │
 *      │   │           │  └──► KELMADI
 *      │   │           └──► BEKOR_QILINDI
 *      │   └──► VAQT_TAKLIF_QILINDI ──► TASDIQLANDI (mijoz rozi) | BEKOR_QILINDI
 *      └──► RAD_ETILDI | BEKOR_QILINDI
 *
 * Admin istalgan holatni qo'lda o'rnata oladi (tuzatish uchun).
 */
import type { Holat, Kim, Rol } from "../turlar";
import { YAKUNIY_HOLATLAR } from "../turlar";

const OTISHLAR: Record<Holat, Partial<Record<Holat, Rol[]>>> = {
  KUTILMOQDA: {
    TASDIQLANDI: ["HAMKOR"],
    RAD_ETILDI: ["HAMKOR"],
    VAQT_TAKLIF_QILINDI: ["HAMKOR"],
    BEKOR_QILINDI: ["MIJOZ"],
  },
  VAQT_TAKLIF_QILINDI: {
    TASDIQLANDI: ["MIJOZ"],
    BEKOR_QILINDI: ["MIJOZ", "HAMKOR"],
  },
  TASDIQLANDI: {
    JARAYONDA: ["HAMKOR"],
    YAKUNLANDI: ["HAMKOR"],
    KELMADI: ["HAMKOR"],
    BEKOR_QILINDI: ["MIJOZ", "HAMKOR"],
  },
  JARAYONDA: {
    YAKUNLANDI: ["HAMKOR"],
  },
  YAKUNLANDI: {},
  RAD_ETILDI: {},
  BEKOR_QILINDI: {},
  KELMADI: {},
};

export function otishMumkinmi(dan: Holat, ga: Holat, kim: Kim): boolean {
  if (dan === ga) return false;
  if (kim === "ADMIN") return true;
  if (kim === "TIZIM") return false;
  return OTISHLAR[dan][ga]?.includes(kim) ?? false;
}

export function mumkinOtishlar(dan: Holat, kim: Kim): Holat[] {
  return (Object.keys(OTISHLAR[dan]) as Holat[]).filter((h) => otishMumkinmi(dan, h, kim));
}

export function yakuniymi(h: Holat) {
  return YAKUNIY_HOLATLAR.includes(h);
}

/** Hamkor belgilangan muddatda javob bermagan so'rov */
export function kechikkanmi(
  bron: { holat: string; javobMuddati: Date | null },
  hozir: Date = new Date(),
): boolean {
  return bron.holat === "KUTILMOQDA" && !!bron.javobMuddati && bron.javobMuddati < hozir;
}

/** Mijoz uchun bosqichlar chizig'i (stepper) */
export function bosqichlar(holat: Holat, darhol: boolean) {
  const qadamlar = [
    { kalit: "YUBORILDI", nom: darhol ? "Band qilindi" : "So'rov yuborildi" },
    { kalit: "TASDIQLANDI", nom: "Tasdiqlandi" },
    { kalit: "JARAYONDA", nom: "Xizmatda" },
    { kalit: "YAKUNLANDI", nom: "Yakunlandi" },
  ];
  const daraja: Record<Holat, number> = {
    KUTILMOQDA: 0,
    VAQT_TAKLIF_QILINDI: 0,
    TASDIQLANDI: 1,
    JARAYONDA: 2,
    YAKUNLANDI: 3,
    RAD_ETILDI: 0,
    BEKOR_QILINDI: 0,
    KELMADI: 1,
  };
  return { qadamlar, joriy: daraja[holat], toxtagan: yakuniymi(holat) && holat !== "YAKUNLANDI" };
}
