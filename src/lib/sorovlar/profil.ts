import { db } from "../db";
import { bronlardanMashinalar, STANDART_BILDIRISHNOMA, type ObunaT, type ProfilT } from "../profil";

function json<T>(s: string | null | undefined, standart: T): T {
  try {
    return s ? (JSON.parse(s) as T) : standart;
  } catch {
    return standart;
  }
}

/** Mijoz profili. Hali saqlanmagan bo'lsa, bronlardan standart profil yasaladi. */
export async function profilOl(telefon: string): Promise<ProfilT> {
  const [p, bronlar] = await Promise.all([
    db.profil.findUnique({ where: { telefon } }),
    db.bron.findMany({ where: { mijozTelefon: telefon }, orderBy: { yaratilgan: "desc" }, select: { mijozIsm: true, mashina: true, davlatRaqami: true } }),
  ]);
  if (p) {
    return {
      telefon,
      ism: p.ism,
      mashinalar: json(p.mashinalar, []),
      kartalar: json(p.kartalar, []),
      obuna: (p.obuna as ObunaT) ?? "ODDIY",
      obunaTugash: p.obunaTugash?.toISOString() ?? null,
      bildirishnomalar: json(p.bildirishnomalar, STANDART_BILDIRISHNOMA),
      saqlangan: true,
    };
  }
  return {
    telefon,
    ism: bronlar[0]?.mijozIsm ?? "",
    mashinalar: bronlardanMashinalar(bronlar),
    kartalar: [],
    obuna: "ODDIY",
    obunaTugash: null,
    bildirishnomalar: STANDART_BILDIRISHNOMA,
    saqlangan: false,
  };
}

/** Profilni qisman yangilaydi (yo'q bo'lsa yaratadi) */
export async function profilYangila(telefon: string, ozgarish: Partial<Omit<ProfilT, "telefon" | "saqlangan">>) {
  const joriy = await profilOl(telefon);
  const y = { ...joriy, ...ozgarish };
  const data = {
    ism: y.ism,
    mashinalar: JSON.stringify(y.mashinalar),
    kartalar: JSON.stringify(y.kartalar),
    obuna: y.obuna,
    obunaTugash: y.obunaTugash ? new Date(y.obunaTugash) : null,
    bildirishnomalar: JSON.stringify(y.bildirishnomalar),
  };
  await db.profil.upsert({ where: { telefon }, create: { telefon, ...data }, update: data });
}
