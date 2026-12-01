// SQLite test ma'lumotlarini artifact bazasi uchun JSON fayllarga eksport qiladi
// Foydalanish: npx tsx demo/eksport.ts <papka> [kun]
import { PrismaClient } from "@prisma/client";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { lahzaToshkent, sanaQosh, toshkentHozir } from "../src/lib/vaqt";

const db = new PrismaClient();
const [papka, kunStr = "14"] = process.argv.slice(2);
const bugun = toshkentHozir().sana;
const chegara = sanaQosh(bugun, -Number(kunStr));

function yoz(kol: string, id: string, d: unknown) {
  mkdirSync(path.join(papka, kol), { recursive: true });
  writeFileSync(path.join(papka, kol, `${id}.json`), JSON.stringify(d));
}

async function main() {
  const joylar = await db.joy.findMany({ include: { xizmatlar: true, ishVaqtlari: true, ajratilganVaqtlar: true, resurslar: true } });
  for (const { id, xizmatlar, ishVaqtlari, ajratilganVaqtlar, resurslar, ...j } of joylar) {
    yoz("joylar", id, {
      ...j,
      xizmatlar: xizmatlar.map((x) => ({ ...x })),
      ishVaqtlari: ishVaqtlari.map(({ haftaKuni, ochilish, yopilish }) => ({ haftaKuni, ochilish, yopilish })),
      ajratilganVaqtlar: ajratilganVaqtlar.map(({ id, vaqt, sigim }) => ({ id, vaqt, sigim })),
      resurslar: resurslar.map(({ id, nom, tur, faol }) => ({ id, nom, tur, faol })),
    });
  }
  const bronlar = await db.bron.findMany({ where: { sana: { gte: chegara } }, include: { tarix: true } });
  for (const { id, tarix, ...b } of bronlar) yoz("bronlar", id, { ...b, tarix: tarix.map(({ id, holat, kim, izoh, vaqt }) => ({ id, holat, kim, izoh, vaqt })) });
  const idlar = new Set(bronlar.map((b) => b.id));
  const sharhlar = (await db.sharh.findMany()).filter((s) => idlar.has(s.bronId));
  for (const { id, ...s } of sharhlar) yoz("sharhlar", id, s);

  // Tashriflar kunlik jamlanmasi
  const kunlar: Record<string, { m: Set<string>; k: number; jk: Set<string>; j: Record<string, [number, Set<string>]>; s: Record<string, number> }> = {};
  for (const t of await db.tashrif.findMany()) {
    const sana = lahzaToshkent(t.yaratilgan).sana;
    const x = (kunlar[sana] ??= { m: new Set(), k: 0, jk: new Set(), j: {}, s: {} });
    x.m.add(t.mehmonId);
    x.k++;
    x.s[t.yol] = (x.s[t.yol] ?? 0) + 1;
    if (t.joyId) {
      x.jk.add(t.mehmonId);
      const y = (x.j[t.joyId] ??= [0, new Set()]);
      y[0]++;
      y[1].add(t.mehmonId);
    }
  }
  const asos = Object.fromEntries(
    Object.entries(kunlar).map(([s, x]) => [s, { m: x.m.size, k: x.k, jk: x.jk.size, j: Object.fromEntries(Object.entries(x.j).map(([id, [a, b]]) => [id, [a, b.size]])), s: x.s }]),
  );
  yoz("stat", "asos", { kunlar: asos });
  console.log(`joylar ${joylar.length}, bronlar ${bronlar.length}, sharhlar ${sharhlar.length}, stat kunlari ${Object.keys(asos).length}`);
}
main().finally(() => db.$disconnect());
