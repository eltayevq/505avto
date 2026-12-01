import type { Prisma } from "@prisma/client";
import { db } from "../db";
import { isTur, type Daraja, type Tur } from "../turlar";

export interface ReytingT {
  ortacha: number | null;
  soni: number;
}

export async function reytinglar(joyIdlar?: string[]): Promise<Map<string, ReytingT>> {
  const g = await db.sharh.groupBy({
    by: ["joyId"],
    where: { korinadi: true, ...(joyIdlar ? { joyId: { in: joyIdlar } } : {}) },
    _avg: { baho: true },
    _count: { _all: true },
  });
  return new Map(g.map((x) => [x.joyId, { ortacha: x._avg.baho, soni: x._count._all }]));
}

async function yakunlanganBronlar(joyIdlar: string[]) {
  const g = await db.bron.groupBy({
    by: ["joyId"],
    where: { joyId: { in: joyIdlar }, holat: "YAKUNLANDI" },
    _count: { _all: true },
  });
  return new Map(g.map((x) => [x.joyId, x._count._all]));
}

export interface JoyFiltr {
  tur?: string;
  tuman?: string;
  q?: string;
  darhol?: boolean;
  saralash?: string;
}

export const SARALASH = [
  { qiymat: "tavsiya", nom: "Tavsiya etilgan" },
  { qiymat: "reyting", nom: "Reyting bo'yicha" },
  { qiymat: "narx", nom: "Arzonroq" },
  { qiymat: "mashhur", nom: "Ko'p bron qilingan" },
] as const;

export type JoyKartaT = Awaited<ReturnType<typeof joylarRoyxati>>[number];

export async function joylarRoyxati(f: JoyFiltr = {}) {
  const where: Prisma.JoyWhereInput = { faol: true };
  if (isTur(f.tur)) where.tur = f.tur;
  if (f.tuman) where.tuman = f.tuman;
  if (f.darhol) where.bronDarajasi = { in: ["AJRATILGAN", "TOLIQ"] };
  const q = f.q?.trim();
  if (q) {
    where.OR = [
      { nom: { contains: q, mode: "insensitive" } },
      { tavsif: { contains: q, mode: "insensitive" } },
      { tuman: { contains: q, mode: "insensitive" } },
      { xizmatlar: { some: { nom: { contains: q, mode: "insensitive" }, faol: true } } },
    ];
  }

  const joylar = await db.joy.findMany({
    where,
    include: { xizmatlar: { where: { faol: true }, orderBy: { tartib: "asc" } } },
  });
  const idlar = joylar.map((j) => j.id);
  const [rey, bronlar] = await Promise.all([reytinglar(idlar), yakunlanganBronlar(idlar)]);

  const natija = joylar.map((j) => {
    const r = rey.get(j.id) ?? { ortacha: null, soni: 0 };
    return {
      id: j.id,
      slug: j.slug,
      nom: j.nom,
      tur: j.tur as Tur,
      tuman: j.tuman,
      manzil: j.manzil,
      moljal: j.moljal,
      bronDarajasi: j.bronDarajasi as Daraja,
      tekshirilgan: j.tekshirilgan,
      minNarx: j.xizmatlar.length ? Math.min(...j.xizmatlar.map((x) => x.narxDan)) : null,
      xizmatlar: j.xizmatlar.map((x) => x.nom),
      xizmatlarNarx: j.xizmatlar.map((x) => ({ nom: x.nom, narxDan: x.narxDan, narxGacha: x.narxGacha, davomiylik: x.davomiylik })),
      reyting: r,
      bronSoni: bronlar.get(j.id) ?? 0,
    };
  });

  const ball = (j: (typeof natija)[number]) =>
    (j.tekshirilgan ? 1 : 0) * 2 + (j.reyting.ortacha ?? 3.5) + Math.log10(1 + j.reyting.soni) + Math.log10(1 + j.bronSoni) / 2;

  switch (f.saralash) {
    case "reyting":
      natija.sort((a, b) => (b.reyting.ortacha ?? 0) - (a.reyting.ortacha ?? 0) || b.reyting.soni - a.reyting.soni);
      break;
    case "narx":
      natija.sort((a, b) => (a.minNarx ?? Infinity) - (b.minNarx ?? Infinity));
      break;
    case "mashhur":
      natija.sort((a, b) => b.bronSoni - a.bronSoni);
      break;
    default:
      natija.sort((a, b) => ball(b) - ball(a));
  }
  return natija;
}

export async function joyBatafsil(slug: string) {
  const joy = await db.joy.findUnique({
    where: { slug },
    include: {
      xizmatlar: { where: { faol: true }, orderBy: { tartib: "asc" } },
      ishVaqtlari: { orderBy: { haftaKuni: "asc" } },
      ajratilganVaqtlar: { orderBy: { vaqt: "asc" } },
      resurslar: { where: { faol: true } },
      sharhlar: { where: { korinadi: true }, orderBy: { yaratilgan: "desc" }, take: 30 },
    },
  });
  if (!joy) return null;
  const [rey, taqsimot, bronSoni] = await Promise.all([
    reytinglar([joy.id]),
    db.sharh.groupBy({ by: ["baho"], where: { joyId: joy.id, korinadi: true }, _count: { _all: true } }),
    db.bron.count({ where: { joyId: joy.id, holat: "YAKUNLANDI" } }),
  ]);
  return {
    ...joy,
    tur: joy.tur as Tur,
    bronDarajasi: joy.bronDarajasi as Daraja,
    reyting: rey.get(joy.id) ?? { ortacha: null, soni: 0 },
    bahoTaqsimoti: Object.fromEntries(taqsimot.map((t) => [t.baho, t._count._all])) as Record<number, number>,
    bronSoni,
  };
}

export async function joylarSoni() {
  const g = await db.joy.groupBy({ by: ["tur"], where: { faol: true }, _count: { _all: true } });
  return Object.fromEntries(g.map((x) => [x.tur, x._count._all])) as Partial<Record<Tur, number>>;
}
