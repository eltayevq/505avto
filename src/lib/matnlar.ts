import type { Daraja, Holat, Kim, ResursTur, Tur } from "./turlar";

export const TUR_NOMI: Record<Tur, string> = {
  SERVIS: "Avtoservis",
  MOYKA: "Moyka",
  DETAILING: "Detailing",
};

export const DARAJA_NOMI: Record<Daraja, string> = {
  SOROV: "So'rov orqali",
  AJRATILGAN: "Ajratilgan vaqtlar",
  TOLIQ: "To'liq kalendar",
};

/** Mijozga ko'rinadigan tasdiqlanish belgisi */
export const DARAJA_BELGI: Record<Daraja, string> = {
  SOROV: "15 daqiqada tasdiqlanadi",
  AJRATILGAN: "Darhol tasdiqlanadi",
  TOLIQ: "Darhol tasdiqlanadi",
};

export const DARAJA_TAVSIF: Record<Daraja, string> = {
  SOROV:
    "Hamkor vaqt jadvalini yuritmaydi. Har bir so'rovga «Qabul», «Rad» yoki «Boshqa vaqt taklif qilish» bilan javob beradi.",
  AJRATILGAN:
    "Hamkor odatda bo'sh turadigan bir nechta vaqtni belgilaydi. Mijoz faqat shu vaqtlarni ko'radi va bron darhol tasdiqlanadi.",
  TOLIQ:
    "Ish soatlari va bokslar (yoki ustalar) bo'yicha tizim bo'sh vaqtlarni o'zi hisoblaydi. Bron darhol tasdiqlanadi.",
};

export const HOLAT_NOMI: Record<Holat, string> = {
  KUTILMOQDA: "Javob kutilmoqda",
  VAQT_TAKLIF_QILINDI: "Boshqa vaqt taklif qilindi",
  TASDIQLANDI: "Tasdiqlandi",
  JARAYONDA: "Xizmat ko'rsatilmoqda",
  YAKUNLANDI: "Yakunlandi",
  RAD_ETILDI: "Rad etildi",
  BEKOR_QILINDI: "Bekor qilindi",
  KELMADI: "Mijoz kelmadi",
};

export const KIM_NOMI: Record<Kim, string> = {
  MIJOZ: "Mijoz",
  HAMKOR: "Hamkor",
  ADMIN: "Admin",
  TIZIM: "Tizim",
};

export const RESURS_TUR_NOMI: Record<ResursTur, string> = {
  BOKS: "Boks",
  USTA: "Usta",
};

export const HAFTA_KUNLARI = [
  "Dushanba",
  "Seshanba",
  "Chorshanba",
  "Payshanba",
  "Juma",
  "Shanba",
  "Yakshanba",
];
export const HAFTA_KUNLARI_QISQA = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

export const OYLAR = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];
