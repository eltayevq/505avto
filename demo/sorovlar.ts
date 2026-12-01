/** lib/sorovlar/* ning brauzer versiyasi: bir xil natija shakllari, ma'lumot ombordan */
import { BRON_OLDINGA_KUN, MIN_OLDINDAN_DAQIQA } from "@/config/brand";
import { vaqtVariantlari } from "@/lib/bron/vaqtlar";
import { BAND_HOLATLAR, isTur, type Daraja, type Holat, type Tur } from "@/lib/turlar";
import { lahzaToshkent, sanaQosh, toshkentHozir, toshkentLahza } from "@/lib/vaqt";
import { ombor, type BronD, type JoyD } from "./store";
import { bronlardanMashinalar, STANDART_BILDIRISHNOMA, type ProfilT } from "@/lib/profil";

export const SARALASH = [
  { qiymat: "tavsiya", nom: "Tavsiya etilgan" },
  { qiymat: "reyting", nom: "Reyting bo'yicha" },
  { qiymat: "narx", nom: "Arzonroq" },
  { qiymat: "mashhur", nom: "Ko'p bron qilingan" },
] as const;

export interface ReytingT {
  ortacha: number | null;
  soni: number;
}

export function reytinglar(): Map<string, ReytingT> {
  const m = new Map<string, { j: number; n: number }>();
  for (const s of ombor().sharhlar) {
    if (!s.korinadi) continue;
    const x = m.get(s.joyId) ?? { j: 0, n: 0 };
    x.j += s.baho;
    x.n++;
    m.set(s.joyId, x);
  }
  return new Map([...m].map(([k, v]) => [k, { ortacha: v.j / v.n, soni: v.n }]));
}

function yakunlanganSoni() {
  const m = new Map<string, number>();
  for (const b of ombor().bronlar) if (b.holat === "YAKUNLANDI") m.set(b.joyId, (m.get(b.joyId) ?? 0) + 1);
  return m;
}

const kichik = (x: string) => x.toLocaleLowerCase();

export function joylarRoyxati(f: { tur?: string; tuman?: string; q?: string; darhol?: boolean; saralash?: string } = {}) {
  const rey = reytinglar();
  const yak = yakunlanganSoni();
  const q = kichik(f.q?.trim() ?? "");
  const natija = ombor()
    .joylar.filter((j) => j.faol)
    .filter((j) => !isTur(f.tur) || j.tur === f.tur)
    .filter((j) => !f.tuman || j.tuman === f.tuman)
    .filter((j) => !f.darhol || j.bronDarajasi !== "SOROV")
    .filter(
      (j) =>
        !q ||
        kichik(j.nom).includes(q) ||
        kichik(j.tavsif).includes(q) ||
        kichik(j.tuman).includes(q) ||
        j.xizmatlar.some((x) => x.faol && kichik(x.nom).includes(q)),
    )
    .map((j) => {
      const xiz = j.xizmatlar.filter((x) => x.faol).sort((a, b) => a.tartib - b.tartib);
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
        minNarx: xiz.length ? Math.min(...xiz.map((x) => x.narxDan)) : null,
        xizmatlar: xiz.map((x) => x.nom),
        xizmatlarNarx: xiz.map((x) => ({ nom: x.nom, narxDan: x.narxDan, narxGacha: x.narxGacha, davomiylik: x.davomiylik })),
        reyting: rey.get(j.id) ?? { ortacha: null, soni: 0 },
        bronSoni: yak.get(j.id) ?? 0,
      };
    });
  const ball = (j: (typeof natija)[number]) =>
    (j.tekshirilgan ? 2 : 0) + (j.reyting.ortacha ?? 3.5) + Math.log10(1 + j.reyting.soni) + Math.log10(1 + j.bronSoni) / 2;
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
export type JoyKartaT = ReturnType<typeof joylarRoyxati>[number];

export function joyBatafsil(slug: string) {
  const joy = ombor().joylar.find((j) => j.slug === slug);
  if (!joy) return null;
  const sharhlar = ombor()
    .sharhlar.filter((s) => s.joyId === joy.id && s.korinadi)
    .sort((a, b) => +b.yaratilgan - +a.yaratilgan)
    .slice(0, 30);
  const taq: Record<number, number> = {};
  for (const s of ombor().sharhlar) if (s.joyId === joy.id && s.korinadi) taq[s.baho] = (taq[s.baho] ?? 0) + 1;
  return {
    ...joy,
    tur: joy.tur as Tur,
    bronDarajasi: joy.bronDarajasi as Daraja,
    xizmatlar: joy.xizmatlar.filter((x) => x.faol).sort((a, b) => a.tartib - b.tartib),
    ishVaqtlari: [...joy.ishVaqtlari].sort((a, b) => a.haftaKuni - b.haftaKuni),
    resurslar: joy.resurslar.filter((r) => r.faol),
    sharhlar,
    reyting: reytinglar().get(joy.id) ?? { ortacha: null, soni: 0 },
    bahoTaqsimoti: taq,
    bronSoni: yakunlanganSoni().get(joy.id) ?? 0,
  };
}

export function joylarSoni() {
  const r: Partial<Record<Tur, number>> = {};
  for (const j of ombor().joylar) if (j.faol) r[j.tur as Tur] = (r[j.tur as Tur] ?? 0) + 1;
  return r;
}

export function joyTop(id: string | null | undefined): JoyD | undefined {
  return ombor().joylar.find((j) => j.id === id);
}

export function boshVaqtlarniHisobla(joyId: string, xizmatId: string, sana: string, istisno?: string) {
  const joy = joyTop(joyId);
  if (!joy || !joy.faol) return [];
  const xizmat = joy.xizmatlar.find((x) => x.id === xizmatId && x.faol);
  if (!xizmat) return [];
  const hozir = toshkentHozir();
  if (sana > sanaQosh(hozir.sana, BRON_OLDINGA_KUN)) return [];
  const bronlar = ombor().bronlar.filter(
    (b) => b.joyId === joyId && b.sana === sana && BAND_HOLATLAR.includes(b.holat as Holat) && b.id !== istisno,
  );
  return vaqtVariantlari({
    joy: { ...joy, bronDarajasi: joy.bronDarajasi as Daraja },
    davomiylik: xizmat.davomiylik,
    sana,
    bronlar,
    hozir,
    minOldindan: MIN_OLDINDAN_DAQIQA,
  });
}

/** Bronga bog'langan joy, xizmat, boks va sharhni qo'shadi */
export function toliq(b: BronD) {
  const joy = joyTop(b.joyId)!;
  const xizmat = joy?.xizmatlar.find((x) => x.id === b.xizmatId) ?? { id: b.xizmatId, joyId: b.joyId, nom: "(o'chirilgan xizmat)", narxDan: 0, narxGacha: null, davomiylik: 30, faol: false, tartib: 0 };
  return {
    ...b,
    joy: joy ?? ({ id: b.joyId, nom: "(o'chirilgan joy)", slug: "", tur: "SERVIS", tuman: "", manzil: "", telefon: "", ishVaqtlari: [] } as unknown as JoyD),
    xizmat,
    resurs: joy?.resurslar.find((r) => r.id === b.resursId) ?? null,
    sharh: ombor().sharhlar.find((s) => s.bronId === b.id) ?? null,
    tarix: [...b.tarix].sort((x, y) => +x.vaqt - +y.vaqt),
  };
}
export type ToliqBron = ReturnType<typeof toliq>;

export function mijozBronlari(tel: string) {
  return ombor()
    .bronlar.filter((b) => b.mijozTelefon === tel)
    .map(toliq)
    .sort((a, b) => (b.sana + b.vaqt).localeCompare(a.sana + a.vaqt));
}

export function bronKodBoyicha(kod: string) {
  const b = ombor().bronlar.find((x) => x.kod === kod);
  return b ? toliq(b) : null;
}

export function hamkorBronT(b: ReturnType<typeof toliq>, joyNomiBilan = false) {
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

export function ortachaJavobDaqiqa(joyId?: string, kundan = 30) {
  const dan = Date.now() - kundan * 86400_000;
  const r = ombor().bronlar.filter((b) => b.javobBerilgan && +b.yaratilgan >= dan && (!joyId || b.joyId === joyId));
  if (!r.length) return null;
  return Math.round(r.reduce((s, b) => s + (+b.javobBerilgan! - +b.yaratilgan), 0) / r.length / 60000);
}

export function kechikkanSoni() {
  const h = new Date();
  return ombor().bronlar.filter((b) => b.holat === "KUTILMOQDA" && b.javobMuddati && b.javobMuddati < h).length;
}

// ---------------- Statistika ----------------

export function davrChegarasi(kun: number, oldingi = false) {
  const bugun = toshkentHozir().sana;
  const boshSana = sanaQosh(bugun, -(kun - 1) - (oldingi ? kun : 0));
  const oxirSana = oldingi ? sanaQosh(bugun, -kun) : bugun;
  return { boshSana, oxirSana, dan: toshkentLahza(boshSana, "00:00"), gacha: toshkentLahza(sanaQosh(oxirSana, 1), "00:00") };
}

/** Kunlik tashrif jamlanmasi: seed (statAsos) + jonli yozuvlar */
function kunlikTashrif() {
  const k = new Map<string, { m: Set<string> | number; k: number; jk: Set<string> | number; j: Map<string, [number, Set<string> | number]>; s: Map<string, number> }>();
  for (const [sana, x] of Object.entries(ombor().statAsos)) {
    k.set(sana, { m: x.m, k: x.k, jk: x.jk, j: new Map(Object.entries(x.j).map(([id, [a, b]]) => [id, [a, b]])), s: new Map(Object.entries(x.s)) });
  }
  // jonli: mehmon sonlari asos ustiga qo'shiladi
  const jonli = new Map<string, { m: Set<string>; k: number; jk: Set<string>; j: Map<string, [number, Set<string>]>; s: Map<string, number> }>();
  for (const t of ombor().tashriflar) {
    const sana = lahzaToshkent(t.yaratilgan).sana;
    const x = jonli.get(sana) ?? { m: new Set(), k: 0, jk: new Set(), j: new Map(), s: new Map() };
    x.m.add(t.mehmonId);
    x.k++;
    x.s.set(t.yol, (x.s.get(t.yol) ?? 0) + 1);
    if (t.joyId) {
      x.jk.add(t.mehmonId);
      const y = x.j.get(t.joyId) ?? [0, new Set<string>()];
      y[0]++;
      y[1].add(t.mehmonId);
      x.j.set(t.joyId, y);
    }
    jonli.set(sana, x);
  }
  const natija = new Map<string, { m: number; k: number; jk: number; j: Map<string, [number, number]>; s: Map<string, number> }>();
  const sonla = (v: Set<string> | number) => (typeof v === "number" ? v : v.size);
  for (const sana of new Set([...k.keys(), ...jonli.keys()])) {
    const a = k.get(sana);
    const b = jonli.get(sana);
    const j = new Map<string, [number, number]>();
    for (const [id, [x, y]] of a?.j ?? []) j.set(id, [x, sonla(y)]);
    for (const [id, [x, y]] of b?.j ?? []) {
      const e = j.get(id) ?? [0, 0];
      j.set(id, [e[0] + x, e[1] + y.size]);
    }
    const s = new Map(a?.s ?? []);
    for (const [yol, n] of b?.s ?? []) s.set(yol, (s.get(yol) ?? 0) + n);
    natija.set(sana, {
      m: sonla(a?.m ?? 0) + (b?.m.size ?? 0),
      k: (a?.k ?? 0) + (b?.k ?? 0),
      jk: sonla(a?.jk ?? 0) + (b?.jk.size ?? 0),
      j,
      s,
    });
  }
  return natija;
}

function davrRaqamlari(boshSana: string, oxirSana: string, dan: Date, gacha: Date, kt: ReturnType<typeof kunlikTashrif>) {
  let korishlar = 0, mehmonlar = 0, joyKorganlar = 0;
  for (const [sana, x] of kt) {
    if (sana < boshSana || sana > oxirSana) continue;
    korishlar += x.k;
    mehmonlar += x.m;
    joyKorganlar += x.jk;
  }
  const br = ombor().bronlar.filter((b) => b.yaratilgan >= dan && b.yaratilgan < gacha);
  return {
    korishlar,
    mehmonlar,
    joyKorganlar,
    bronlar: br.length,
    yakunlangan: br.filter((b) => b.holat === "YAKUNLANDI").length,
    mijozlar: new Set(br.map((b) => b.mijozTelefon)).size,
  };
}

export function umumiyStatistika(kun: number) {
  const joriy = davrChegarasi(kun);
  const oldingi = davrChegarasi(kun, true);
  const kt = kunlikTashrif();
  const hozirgi = davrRaqamlari(joriy.boshSana, joriy.oxirSana, joriy.dan, joriy.gacha, kt);
  const avvalgi = davrRaqamlari(oldingi.boshSana, oldingi.oxirSana, oldingi.dan, oldingi.gacha, kt);
  const kunlar = Array.from({ length: kun }, (_, i) => {
    const sana = sanaQosh(joriy.boshSana, i);
    const x = kt.get(sana);
    return { sana, mehmonlar: x?.m ?? 0, korishlar: x?.k ?? 0, bronlar: 0 };
  });
  const idx = new Map(kunlar.map((k, i) => [k.sana, i]));
  const holatlar: Partial<Record<Holat, number>> = {};
  for (const b of ombor().bronlar) {
    if (b.yaratilgan < joriy.dan || b.yaratilgan >= joriy.gacha) continue;
    const i = idx.get(lahzaToshkent(b.yaratilgan).sana);
    if (i != null) kunlar[i].bronlar++;
    holatlar[b.holat as Holat] = (holatlar[b.holat as Holat] ?? 0) + 1;
  }
  const sah = new Map<string, number>();
  for (const [sana, x] of kt) if (sana >= joriy.boshSana && sana <= joriy.oxirSana) for (const [y, n] of x.s) sah.set(y, (sah.get(y) ?? 0) + n);
  return {
    kun,
    joriy,
    hozirgi,
    avvalgi,
    kunlar,
    holatlar,
    ortachaJavob: ortachaJavobDaqiqa(undefined, kun),
    kechikkan: kechikkanSoni(),
    sahifalar: [...sah].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([yol, soni]) => ({ yol, soni })),
  };
}

export function joylarStatistikasi(kun: number) {
  const { boshSana, oxirSana, dan, gacha } = davrChegarasi(kun);
  const kt = kunlikTashrif();
  const rey = reytinglar();
  return ombor()
    .joylar.map((j) => {
      let korishlar = 0, noyob = 0;
      for (const [sana, x] of kt) {
        if (sana < boshSana || sana > oxirSana) continue;
        const y = x.j.get(j.id);
        if (y) {
          korishlar += y[0];
          noyob += y[1];
        }
      }
      const br = ombor().bronlar.filter((b) => b.joyId === j.id && b.yaratilgan >= dan && b.yaratilgan < gacha);
      return {
        id: j.id, nom: j.nom, tur: j.tur, tuman: j.tuman, bronDarajasi: j.bronDarajasi, faol: j.faol, tekshirilgan: j.tekshirilgan, slug: j.slug,
        korishlar,
        noyob,
        bronlar: br.length,
        yakunlangan: br.filter((b) => b.holat === "YAKUNLANDI").length,
        konversiya: noyob ? br.length / noyob : 0,
        reyting: rey.get(j.id) ?? { ortacha: null, soni: 0 },
      };
    })
    .sort((a, b) => b.korishlar - a.korishlar);
}

export function joyKunlikStatistika(joyId: string, kun: number) {
  const { boshSana, dan, gacha } = davrChegarasi(kun);
  const kt = kunlikTashrif();
  const kunlar = Array.from({ length: kun }, (_, i) => {
    const sana = sanaQosh(boshSana, i);
    const y = kt.get(sana)?.j.get(joyId);
    return { sana, korishlar: y?.[0] ?? 0, noyob: y?.[1] ?? 0, bronlar: 0 };
  });
  const idx = new Map(kunlar.map((k, i) => [k.sana, i]));
  let jamiBron = 0;
  for (const b of ombor().bronlar) {
    if (b.joyId !== joyId || b.yaratilgan < dan || b.yaratilgan >= gacha) continue;
    jamiBron++;
    const i = idx.get(lahzaToshkent(b.yaratilgan).sana);
    if (i != null) kunlar[i].bronlar++;
  }
  return {
    kunlar,
    jamiKorish: kunlar.reduce((s, k) => s + k.korishlar, 0),
    noyob: kunlar.reduce((s, k) => s + k.noyob, 0),
    jamiBron,
  };
}

export function keyingiBoshVaqtlar(limit = 6) {
  const bugun = toshkentHozir().sana;
  const natija: { slug: string; nom: string; tuman: string; xizmat: string; sana: string; vaqt: string; qoldi?: number; tekshirilgan: boolean }[] = [];
  for (const j of ombor().joylar) {
    if (!j.faol || j.bronDarajasi === "SOROV") continue;
    const x = j.xizmatlar.filter((y) => y.faol).sort((a, b) => a.tartib - b.tartib)[0];
    if (!x) continue;
    for (let i = 0; i < 3; i++) {
      const sana = sanaQosh(bugun, i);
      const v = boshVaqtlarniHisobla(j.id, x.id, sana).find((y) => y.bosh);
      if (v) {
        natija.push({ slug: j.slug, nom: j.nom, tuman: j.tuman, xizmat: x.nom, sana, vaqt: v.vaqt, qoldi: v.qoldi, tekshirilgan: j.tekshirilgan });
        break;
      }
    }
  }
  return natija.sort((a, b) => (a.sana + a.vaqt).localeCompare(b.sana + b.vaqt)).slice(0, limit);
}

// ---------------- Profil ----------------

export function profilOl(telefon: string): ProfilT {
  const p = ombor().profillar.find((x) => x.telefon === telefon);
  if (p) return { ...p, saqlangan: true };
  const bronlar = ombor()
    .bronlar.filter((b) => b.mijozTelefon === telefon)
    .sort((a, b) => +b.yaratilgan - +a.yaratilgan);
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
