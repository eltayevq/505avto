import type { Prisma, PrismaClient } from "@prisma/client";
import { db } from "../db";
import { BRON_OLDINGA_KUN, MIN_OLDINDAN_DAQIQA } from "@/config/brand";
import { vaqtVariantlari } from "../bron/vaqtlar";
import { otishMumkinmi } from "../bron/holat";
import { BAND_HOLATLAR, type Daraja, type Holat, type Kim } from "../turlar";
import { HOLAT_NOMI } from "../matnlar";
import { sanaQosh, toshkentHozir, vaqtDaqiqa } from "../vaqt";

type Klient = PrismaClient | Prisma.TransactionClient;

export async function joyJadvali(joyId: string, k: Klient = db) {
  return k.joy.findUnique({
    where: { id: joyId },
    include: { ishVaqtlari: true, ajratilganVaqtlar: true, resurslar: true, xizmatlar: true },
  });
}

/** Mijozga ko'rsatiladigan vaqtlar (bandlik bilan) */
export async function boshVaqtlarniHisobla(
  joyId: string,
  xizmatId: string,
  sana: string,
  k: Klient = db,
) {
  const joy = await joyJadvali(joyId, k);
  if (!joy || !joy.faol) return [];
  const xizmat = joy.xizmatlar.find((x) => x.id === xizmatId && x.faol);
  if (!xizmat) return [];
  const hozir = toshkentHozir();
  if (sana > sanaQosh(hozir.sana, BRON_OLDINGA_KUN)) return [];
  const bronlar = await k.bron.findMany({
    where: { joyId, sana, holat: { in: BAND_HOLATLAR } },
    select: { vaqt: true, tugashVaqti: true, resursId: true },
  });
  return vaqtVariantlari({
    joy: { ...joy, bronDarajasi: joy.bronDarajasi as Daraja },
    davomiylik: xizmat.davomiylik,
    sana,
    bronlar,
    hozir,
    minOldindan: MIN_OLDINDAN_DAQIQA,
  });
}

export class AmalXatosi extends Error {
  constructor(xabar: string) {
    super(xabar);
    this.name = "AmalXatosi";
  }
}

/** Holatni o'zgartirish: ruxsatni tekshiradi va tarixga yozadi */
export async function holatniOzgartir(opts: {
  bronId: string;
  yangi: Holat;
  kim: Kim;
  izoh?: string | null;
  qoshimcha?: Prisma.BronUncheckedUpdateInput;
}) {
  const { bronId, yangi, kim, izoh, qoshimcha } = opts;
  const bron = await db.bron.findUnique({ where: { id: bronId } });
  if (!bron) throw new AmalXatosi("Bron topilmadi");
  const eski = bron.holat as Holat;
  if (!otishMumkinmi(eski, yangi, kim)) {
    throw new AmalXatosi(
      `«${HOLAT_NOMI[eski]}» holatidagi bronni «${HOLAT_NOMI[yangi]}» holatiga o'tkazib bo'lmaydi`,
    );
  }
  const birinchiJavob = kim === "HAMKOR" && eski === "KUTILMOQDA" && !bron.javobBerilgan;
  await db.$transaction([
    db.bron.update({
      where: { id: bronId },
      data: { holat: yangi, ...(birinchiJavob ? { javobBerilgan: new Date() } : {}), ...qoshimcha },
    }),
    db.bronTarixi.create({ data: { bronId, holat: yangi, kim, izoh: izoh || null } }),
  ]);
  return bron;
}

export function xatoMatni(e: unknown): string {
  if (e instanceof AmalXatosi) return e.message;
  if (e instanceof Error && (e.name === "RuxsatXatosi" || e.name === "KirishXatosi")) return e.message;
  console.error(e);
  return "Kutilmagan xatolik yuz berdi. Qayta urinib ko'ring.";
}

export async function mijozBronlari(telefon: string) {
  await muddatiOtganlarniYop();
  return db.bron.findMany({
    where: { mijozTelefon: telefon },
    include: { joy: { select: { nom: true, slug: true, tur: true, manzil: true, tuman: true } }, xizmat: true, sharh: { select: { id: true } } },
    orderBy: [{ sana: "desc" }, { vaqt: "desc" }],
  });
}

export async function bronKodBoyicha(kod: string) {
  await muddatiOtganlarniYop();
  return db.bron.findUnique({
    where: { kod },
    include: {
      joy: true,
      xizmat: true,
      resurs: true,
      tarix: { orderBy: { vaqt: "asc" } },
      sharh: true,
    },
  });
}

type BronXizmatResurs = Prisma.BronGetPayload<{ include: { xizmat: true; resurs: true; joy: { select: { nom: true } } } }>;

/** Client komponentlarga uzatish uchun (Date -> string) */
export function hamkorBronT(b: BronXizmatResurs, joyNomiBilan = false) {
  return {
    id: b.id,
    kod: b.kod,
    sana: b.sana,
    vaqt: b.vaqt,
    tugashVaqti: b.tugashVaqti,
    holat: b.holat,
    darhol: b.darhol,
    mijozIsm: b.mijozIsm,
    mijozTelefon: b.mijozTelefon,
    mashina: b.mashina,
    davlatRaqami: b.davlatRaqami,
    izoh: b.izoh,
    taklifSana: b.taklifSana,
    taklifVaqt: b.taklifVaqt,
    hamkorIzohi: b.hamkorIzohi,
    javobMuddati: b.javobMuddati?.toISOString() ?? null,
    kechikkan: b.holat === "KUTILMOQDA" && !!b.javobMuddati && b.javobMuddati < new Date(),
    xizmat: { nom: b.xizmat.nom, davomiylik: b.xizmat.davomiylik },
    resurs: b.resurs ? { nom: b.resurs.nom } : null,
    joyNomi: joyNomiBilan ? b.joy.nom : undefined,
  };
}

export const BRON_INCLUDE = { xizmat: true, resurs: true, joy: { select: { nom: true } } } as const;

/** O'rtacha javob vaqti (daqiqa) — SOROV bronlar bo'yicha */
export async function ortachaJavobDaqiqa(joyId?: string, kundan = 30) {
  const dan = new Date(Date.now() - kundan * 86400_000);
  const r = await db.bron.findMany({
    where: { javobBerilgan: { not: null }, yaratilgan: { gte: dan }, ...(joyId ? { joyId } : {}) },
    select: { yaratilgan: true, javobBerilgan: true },
  });
  if (!r.length) return null;
  const jami = r.reduce((s, b) => s + (b.javobBerilgan!.getTime() - b.yaratilgan.getTime()), 0);
  return Math.round(jami / r.length / 60000);
}

/** Bosh sahifa tablosi: darhol tasdiqlanadigan joylarning eng yaqin bo'sh vaqti */
export async function keyingiBoshVaqtlar(limit = 6) {
  // Hammasi 2 ta so'rovda: joylar jadvali bilan, so'ng 3 kunlik bandliklar; qolgani xotirada hisoblanadi
  const hozir = toshkentHozir();
  const kunlar = [0, 1, 2].map((i) => sanaQosh(hozir.sana, i));
  const joylar = await db.joy.findMany({
    where: { faol: true, bronDarajasi: { in: ["AJRATILGAN", "TOLIQ"] } },
    include: {
      ishVaqtlari: true,
      ajratilganVaqtlar: true,
      resurslar: true,
      xizmatlar: { where: { faol: true }, orderBy: { tartib: "asc" } },
    },
  });
  const bronlar = await db.bron.findMany({
    where: { joyId: { in: joylar.map((j) => j.id) }, sana: { in: kunlar }, holat: { in: BAND_HOLATLAR } },
    select: { joyId: true, sana: true, vaqt: true, tugashVaqti: true, resursId: true },
  });
  const natija: { slug: string; nom: string; tuman: string; xizmat: string; sana: string; vaqt: string; qoldi?: number; tekshirilgan: boolean }[] = [];
  for (const j of joylar) {
    const x = j.xizmatlar[0];
    if (!x) continue;
    for (const sana of kunlar) {
      const v = vaqtVariantlari({
        joy: { ...j, bronDarajasi: j.bronDarajasi as Daraja },
        davomiylik: x.davomiylik,
        sana,
        bronlar: bronlar.filter((b) => b.joyId === j.id && b.sana === sana),
        hozir,
        minOldindan: MIN_OLDINDAN_DAQIQA,
      }).find((y) => y.bosh);
      if (v) {
        natija.push({ slug: j.slug, nom: j.nom, tuman: j.tuman, xizmat: x.nom, sana, vaqt: v.vaqt, qoldi: v.qoldi, tekshirilgan: j.tekshirilgan });
        break;
      }
    }
  }
  return natija.sort((a, b) => (a.sana + a.vaqt).localeCompare(b.sana + b.vaqt)).slice(0, limit);
}

let oxirgiTozalash = 0;

/**
 * Javob berilmay vaqti o'tib ketgan so'rovlarni yopadi (KUTILMOQDA va VAQT_TAKLIF_QILINDI).
 * Alohida fon vazifasi yo'q: sahifalar ochilganda chaqiriladi, bir nusxada daqiqasiga ko'pi bilan bir marta ishlaydi.
 */
export async function muddatiOtganlarniYop() {
  if (Date.now() - oxirgiTozalash < 60_000) return 0;
  oxirgiTozalash = Date.now();
  const hozir = toshkentHozir();
  const nomzodlar = await db.bron.findMany({
    where: {
      holat: { in: ["KUTILMOQDA", "VAQT_TAKLIF_QILINDI"] },
      OR: [{ sana: { lte: hozir.sana } }, { taklifSana: { lte: hozir.sana } }],
    },
    select: { id: true, holat: true, sana: true, vaqt: true, taklifSana: true, taklifVaqt: true },
  });
  const otgan = nomzodlar.filter((b) => {
    const taklif = b.holat === "VAQT_TAKLIF_QILINDI" && b.taklifSana && b.taklifVaqt;
    const sana = taklif ? b.taklifSana! : b.sana;
    const vaqt = taklif ? b.taklifVaqt! : b.vaqt;
    return sana < hozir.sana || (sana === hozir.sana && vaqtDaqiqa(vaqt) <= hozir.daqiqa);
  });
  for (const b of otgan) {
    const izoh = b.holat === "KUTILMOQDA" ? "Joy vaqtida javob bermadi, so'rov yopildi" : "Taklif qilingan vaqt o'tib ketdi";
    await db.$transaction([
      db.bron.updateMany({ where: { id: b.id, holat: b.holat }, data: { holat: "BEKOR_QILINDI", hamkorIzohi: izoh } }),
      db.bronTarixi.create({ data: { bronId: b.id, holat: "BEKOR_QILINDI", kim: "TIZIM", izoh } }),
    ]);
  }
  return otgan.length;
}
