/**
 * Admin statistikasi: tashriflar, bronlar, konversiya, joylar bo'yicha kesim.
 * Davr Toshkent kunlari bo'yicha olinadi (bugun ham kiradi).
 */
import { db } from "../db";
import { reytinglar } from "./joylar";
import { ortachaJavobDaqiqa } from "./bronlar";
import { lahzaToshkent, sanaQosh, toshkentHozir, toshkentLahza } from "../vaqt";
import type { Holat } from "../turlar";

export function davrChegarasi(kun: number, oldingi = false) {
  const bugun = toshkentHozir().sana;
  const boshSana = sanaQosh(bugun, -(kun - 1) - (oldingi ? kun : 0));
  const oxirSana = oldingi ? sanaQosh(bugun, -kun) : bugun;
  return {
    boshSana,
    oxirSana,
    dan: toshkentLahza(boshSana, "00:00"),
    gacha: toshkentLahza(sanaQosh(oxirSana, 1), "00:00"),
  };
}

async function davrRaqamlari(dan: Date, gacha: Date) {
  const vaqt = { gte: dan, lt: gacha };
  const [korishlar, mehmonlar, joyKorganlar, bronlar, yakunlangan, mijozlar] = await Promise.all([
    db.tashrif.count({ where: { yaratilgan: vaqt } }),
    db.tashrif.groupBy({ by: ["mehmonId"], where: { yaratilgan: vaqt } }).then((r) => r.length),
    db.tashrif.groupBy({ by: ["mehmonId"], where: { yaratilgan: vaqt, joyId: { not: null } } }).then((r) => r.length),
    db.bron.count({ where: { yaratilgan: vaqt } }),
    db.bron.count({ where: { yaratilgan: vaqt, holat: "YAKUNLANDI" } }),
    db.bron.groupBy({ by: ["mijozTelefon"], where: { yaratilgan: vaqt } }).then((r) => r.length),
  ]);
  return { korishlar, mehmonlar, joyKorganlar, bronlar, yakunlangan, mijozlar };
}

export async function umumiyStatistika(kun: number) {
  const joriy = davrChegarasi(kun);
  const oldingi = davrChegarasi(kun, true);
  const vaqt = { gte: joriy.dan, lt: joriy.gacha };

  const [hozirgi, avvalgi, tashrifQatorlari, bronQatorlari, holatlar, javob, kechikkan, sahifalar] = await Promise.all([
    davrRaqamlari(joriy.dan, joriy.gacha),
    davrRaqamlari(oldingi.dan, oldingi.gacha),
    db.tashrif.findMany({ where: { yaratilgan: vaqt }, select: { mehmonId: true, yaratilgan: true } }),
    db.bron.findMany({ where: { yaratilgan: vaqt }, select: { yaratilgan: true, holat: true } }),
    db.bron.groupBy({ by: ["holat"], where: { yaratilgan: vaqt }, _count: { _all: true } }),
    ortachaJavobDaqiqa(undefined, kun),
    db.bron.count({ where: { holat: "KUTILMOQDA", javobMuddati: { lt: new Date() } } }),
    db.tashrif.groupBy({ by: ["yol"], where: { yaratilgan: vaqt }, _count: { _all: true }, orderBy: { _count: { yol: "desc" } }, take: 8 }),
  ]);

  // Kunlik qatorlar
  const kunlar: { sana: string; mehmonlar: number; korishlar: number; bronlar: number }[] = [];
  for (let i = 0; i < kun; i++) kunlar.push({ sana: sanaQosh(joriy.boshSana, i), mehmonlar: 0, korishlar: 0, bronlar: 0 });
  const indeks = new Map(kunlar.map((k, i) => [k.sana, i]));
  const kunlikMehmon = new Map<string, Set<string>>();
  for (const t of tashrifQatorlari) {
    const s = lahzaToshkent(t.yaratilgan).sana;
    const i = indeks.get(s);
    if (i == null) continue;
    kunlar[i].korishlar++;
    if (!kunlikMehmon.has(s)) kunlikMehmon.set(s, new Set());
    kunlikMehmon.get(s)!.add(t.mehmonId);
  }
  for (const [s, set] of kunlikMehmon) kunlar[indeks.get(s)!].mehmonlar = set.size;
  for (const b of bronQatorlari) {
    const i = indeks.get(lahzaToshkent(b.yaratilgan).sana);
    if (i != null) kunlar[i].bronlar++;
  }

  return {
    kun,
    joriy,
    hozirgi,
    avvalgi,
    kunlar,
    holatlar: Object.fromEntries(holatlar.map((h) => [h.holat, h._count._all])) as Partial<Record<Holat, number>>,
    ortachaJavob: javob,
    kechikkan,
    sahifalar: sahifalar.map((s) => ({ yol: s.yol, soni: s._count._all })),
  };
}

/** Joylar kesimida: ko'rishlar, noyob ko'ruvchilar, bronlar, konversiya */
export async function joylarStatistikasi(kun: number) {
  const { dan, gacha } = davrChegarasi(kun);
  const vaqt = { gte: dan, lt: gacha };
  const [joylar, korishlar, korganlar, bronlar, yakunlangan, rey] = await Promise.all([
    db.joy.findMany({ select: { id: true, nom: true, tur: true, tuman: true, bronDarajasi: true, faol: true, tekshirilgan: true, slug: true } }),
    db.tashrif.groupBy({ by: ["joyId"], where: { yaratilgan: vaqt, joyId: { not: null } }, _count: { _all: true } }),
    db.tashrif.groupBy({ by: ["joyId", "mehmonId"], where: { yaratilgan: vaqt, joyId: { not: null } } }),
    db.bron.groupBy({ by: ["joyId"], where: { yaratilgan: vaqt }, _count: { _all: true } }),
    db.bron.groupBy({ by: ["joyId"], where: { yaratilgan: vaqt, holat: "YAKUNLANDI" }, _count: { _all: true } }),
    reytinglar(),
  ]);
  const kM = new Map(korishlar.map((k) => [k.joyId!, k._count._all]));
  const nM = new Map<string, number>();
  for (const k of korganlar) nM.set(k.joyId!, (nM.get(k.joyId!) ?? 0) + 1);
  const bM = new Map(bronlar.map((k) => [k.joyId, k._count._all]));
  const yM = new Map(yakunlangan.map((k) => [k.joyId, k._count._all]));
  return joylar
    .map((j) => {
      const noyob = nM.get(j.id) ?? 0;
      const b = bM.get(j.id) ?? 0;
      return {
        ...j,
        korishlar: kM.get(j.id) ?? 0,
        noyob,
        bronlar: b,
        yakunlangan: yM.get(j.id) ?? 0,
        konversiya: noyob ? b / noyob : 0,
        reyting: rey.get(j.id) ?? { ortacha: null, soni: 0 },
      };
    })
    .sort((a, b) => b.korishlar - a.korishlar);
}

/** Bitta joy uchun kunlik ko'rishlar va bronlar */
export async function joyKunlikStatistika(joyId: string, kun: number) {
  const { dan, gacha, boshSana } = davrChegarasi(kun);
  const vaqt = { gte: dan, lt: gacha };
  const [t, b] = await Promise.all([
    db.tashrif.findMany({ where: { joyId, yaratilgan: vaqt }, select: { mehmonId: true, yaratilgan: true } }),
    db.bron.findMany({ where: { joyId, yaratilgan: vaqt }, select: { yaratilgan: true } }),
  ]);
  const kunlar = Array.from({ length: kun }, (_, i) => ({ sana: sanaQosh(boshSana, i), korishlar: 0, bronlar: 0 }));
  const idx = new Map(kunlar.map((k, i) => [k.sana, i]));
  for (const x of t) {
    const i = idx.get(lahzaToshkent(x.yaratilgan).sana);
    if (i != null) kunlar[i].korishlar++;
  }
  for (const x of b) {
    const i = idx.get(lahzaToshkent(x.yaratilgan).sana);
    if (i != null) kunlar[i].bronlar++;
  }
  return {
    kunlar,
    jamiKorish: t.length,
    noyob: new Set(t.map((x) => x.mehmonId)).size,
    jamiBron: b.length,
  };
}
