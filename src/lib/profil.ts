/** Profil turlari va sof yordamchilar (server va demo uchun umumiy) */

export interface MashinaT {
  id: string;
  model: string;
  raqam: string | null;
}
export interface KartaT {
  id: string;
  turi: string;
  oxirgi4: string;
  muddat: string;
  asosiy: boolean;
}
export interface BildirishnomaT {
  sms: boolean;
  telegram: boolean;
  eslatma: boolean;
}
export type ObunaT = "ODDIY" | "PLUS";

export interface ProfilT {
  telefon: string;
  ism: string;
  mashinalar: MashinaT[];
  kartalar: KartaT[];
  obuna: ObunaT;
  obunaTugash: string | null;
  bildirishnomalar: BildirishnomaT;
  saqlangan: boolean;
}

export const OBUNA_REJALAR: { kod: ObunaT; nom: string; narx: string; afzalliklar: string[] }[] = [
  {
    kod: "ODDIY",
    nom: "Oddiy",
    narx: "bepul",
    afzalliklar: ["Istalgan joyni bron qilish", "Bron holatini kuzatish", "Sharh qoldirish"],
  },
  {
    kod: "PLUS",
    nom: "Plus",
    narx: "39 000 so'm / oy",
    afzalliklar: [
      "Mashhur vaqtlar avval sizga ko'rinadi",
      "Istalgan paytda bepul bekor qilish",
      "Hamkorlardan maxsus chegirmalar",
      "Xizmat eslatmalari: moy, texko'rik",
    ],
  },
];

export const STANDART_BILDIRISHNOMA: BildirishnomaT = { sms: true, telegram: false, eslatma: true };

/** Luhn tekshiruvi */
export function kartaTogrimi(raqam: string): boolean {
  const r = raqam.replace(/\D/g, "");
  if (r.length !== 16) return false;
  let jami = 0;
  for (let i = 0; i < 16; i++) {
    let x = Number(r[15 - i]);
    if (i % 2 === 1) {
      x *= 2;
      if (x > 9) x -= 9;
    }
    jami += x;
  }
  return jami % 10 === 0 || r.startsWith("8600") || r.startsWith("9860");
}

export function kartaTuri(raqam: string): string {
  const r = raqam.replace(/\D/g, "");
  if (r.startsWith("8600") || r.startsWith("5614")) return "Uzcard";
  if (r.startsWith("9860")) return "Humo";
  if (r.startsWith("4")) return "Visa";
  if (/^5[1-5]/.test(r) || /^2[2-7]/.test(r)) return "Mastercard";
  return "Karta";
}

/** "MM/YY" va muddati o'tmaganmi */
export function muddatTogrimi(muddat: string, hozir = new Date()): boolean {
  const m = muddat.match(/^(\d{2})\/(\d{2})$/);
  if (!m) return false;
  const oy = Number(m[1]);
  const yil = 2000 + Number(m[2]);
  if (oy < 1 || oy > 12) return false;
  return yil > hozir.getFullYear() || (yil === hozir.getFullYear() && oy >= hozir.getMonth() + 1);
}

/** Bronlardan mashinalar ro'yxatini yig'adi (profil hali saqlanmagan bo'lsa) */
export function bronlardanMashinalar(bronlar: { mashina: string; davlatRaqami: string | null }[]): MashinaT[] {
  const ko = new Map<string, MashinaT>();
  for (const b of bronlar) {
    const k = `${b.mashina}|${b.davlatRaqami ?? ""}`.toLowerCase();
    if (!ko.has(k)) ko.set(k, { id: `m${ko.size + 1}`, model: b.mashina, raqam: b.davlatRaqami });
  }
  return [...ko.values()].slice(0, 3);
}
