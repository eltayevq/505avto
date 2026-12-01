export const TURLAR = ["SERVIS", "MOYKA", "DETAILING"] as const;
export type Tur = (typeof TURLAR)[number];

export const DARAJALAR = ["SOROV", "AJRATILGAN", "TOLIQ"] as const;
export type Daraja = (typeof DARAJALAR)[number];

export const HOLATLAR = [
  "KUTILMOQDA",
  "VAQT_TAKLIF_QILINDI",
  "TASDIQLANDI",
  "JARAYONDA",
  "YAKUNLANDI",
  "RAD_ETILDI",
  "BEKOR_QILINDI",
  "KELMADI",
] as const;
export type Holat = (typeof HOLATLAR)[number];

export const ROLLAR = ["MIJOZ", "HAMKOR", "ADMIN"] as const;
export type Rol = (typeof ROLLAR)[number];
export type Kim = Rol | "TIZIM";

export const RESURS_TURLARI = ["BOKS", "USTA"] as const;
export type ResursTur = (typeof RESURS_TURLARI)[number];

export const TUMANLAR = [
  "Bektemir",
  "Chilonzor",
  "Mirobod",
  "Mirzo Ulug'bek",
  "Olmazor",
  "Sergeli",
  "Shayxontohur",
  "Uchtepa",
  "Yakkasaroy",
  "Yangihayot",
  "Yashnobod",
  "Yunusobod",
] as const;

/** Joy vaqtni band qiladigan holatlar */
export const BAND_HOLATLAR: Holat[] = [
  "KUTILMOQDA",
  "VAQT_TAKLIF_QILINDI",
  "TASDIQLANDI",
  "JARAYONDA",
];

/** Yakuniy holatlar: bulardan keyin oddiy o'tish yo'q */
export const YAKUNIY_HOLATLAR: Holat[] = [
  "YAKUNLANDI",
  "RAD_ETILDI",
  "BEKOR_QILINDI",
  "KELMADI",
];

export function isTur(v: unknown): v is Tur {
  return TURLAR.includes(v as Tur);
}
export function isDaraja(v: unknown): v is Daraja {
  return DARAJALAR.includes(v as Daraja);
}
export function isHolat(v: unknown): v is Holat {
  return HOLATLAR.includes(v as Holat);
}
export function isRol(v: unknown): v is Rol {
  return ROLLAR.includes(v as Rol);
}
