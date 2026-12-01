/**
 * Demo ombori: claude.ai artifact bazasi (db capability) bilan sinxronlanadigan
 * xotiradagi holat. Komponentlar useOmbor() orqali o'qiydi, mutatsiyalar
 * xotirani darhol yangilab, bazaga yozadi.
 */
import { useSyncExternalStore } from "react";

export interface XizmatD { id: string; joyId: string; nom: string; narxDan: number; narxGacha: number | null; davomiylik: number; faol: boolean; tartib: number }
export interface IshVaqtiD { haftaKuni: number; ochilish: string; yopilish: string }
export interface AjratilganD { id: string; vaqt: string; sigim: number }
export interface ResursD { id: string; nom: string; tur: string; faol: boolean }
export interface JoyD {
  id: string; slug: string; nom: string; tur: string; tuman: string; manzil: string; moljal: string | null;
  telefon: string; tavsif: string; bronDarajasi: string; qadamDaqiqa: number; tekshirilgan: boolean; faol: boolean;
  yaratilgan: Date; yangilangan: Date;
  xizmatlar: XizmatD[]; ishVaqtlari: IshVaqtiD[]; ajratilganVaqtlar: AjratilganD[]; resurslar: ResursD[];
}
export interface TarixD { id: string; holat: string; kim: string; izoh: string | null; vaqt: Date }
export interface BronD {
  id: string; kod: string; joyId: string; xizmatId: string; resursId: string | null;
  sana: string; vaqt: string; tugashVaqti: string;
  mijozIsm: string; mijozTelefon: string; mashina: string; davlatRaqami: string | null; izoh: string | null;
  holat: string; darhol: boolean; taklifSana: string | null; taklifVaqt: string | null; hamkorIzohi: string | null;
  javobMuddati: Date | null; javobBerilgan: Date | null; yaratilgan: Date; yangilangan: Date;
  tarix: TarixD[];
}
export interface SharhD { id: string; bronId: string; joyId: string; baho: number; matn: string; mijozIsm: string; korinadi: boolean; hamkorJavobi: string | null; yaratilgan: Date }
export interface TashrifD { id: string; mehmonId: string; yol: string; joyId: string | null; yaratilgan: Date }
/** Seed paytidagi tashriflar kunlik jamlanmasi: sana -> {m: mehmonlar, k: ko'rishlar, jk: joy ko'rgan mehmonlar, j: {joyId: [ko'rish, noyob]}, s: {yol: soni}} */
export type StatAsos = Record<string, { m: number; k: number; jk: number; j: Record<string, [number, number]>; s: Record<string, number> }>;

import type { ProfilT } from "@/lib/profil";
export type ProfilD = Omit<ProfilT, "saqlangan">;

export interface OmborHolat {
  holat: "yuklanmoqda" | "tayyor" | "kirish_kerak" | "xato";
  xato?: string;
  joylar: JoyD[];
  bronlar: BronD[];
  sharhlar: SharhD[];
  tashriflar: TashrifD[];
  statAsos: StatAsos;
  profillar: ProfilD[];
}

let s: OmborHolat = { holat: "yuklanmoqda", joylar: [], bronlar: [], sharhlar: [], tashriflar: [], statAsos: {}, profillar: [] };
const tinglovchilar = new Set<() => void>();
const xabarBer = () => tinglovchilar.forEach((t) => t());

export function ombor() {
  return s;
}
export function useOmbor() {
  return useSyncExternalStore(
    (t) => {
      tinglovchilar.add(t);
      return () => tinglovchilar.delete(t);
    },
    () => s,
    () => s,
  );
}

// ---- Seriyalash ----
const SANA_MAYDONLARI = ["yaratilgan", "yangilangan", "javobMuddati", "javobBerilgan", "vaqt"];
function dateGa<T>(o: Record<string, unknown>, maydonlar: string[]): T {
  const r: Record<string, unknown> = { ...o };
  for (const m of maydonlar) if (typeof r[m] === "string" && /^\d{4}-\d{2}-\d{2}T/.test(r[m] as string)) r[m] = new Date(r[m] as string);
  return r as T;
}
function jsonGa(o: unknown): Record<string, unknown> {
  return JSON.parse(JSON.stringify(o));
}

function joyOq(id: string, d: Record<string, unknown>): JoyD {
  const j = dateGa<JoyD>({ ...d, id }, ["yaratilgan", "yangilangan"]);
  return { ...j, xizmatlar: j.xizmatlar ?? [], ishVaqtlari: j.ishVaqtlari ?? [], ajratilganVaqtlar: j.ajratilganVaqtlar ?? [], resurslar: j.resurslar ?? [] };
}
function bronOq(id: string, d: Record<string, unknown>): BronD {
  const b = dateGa<BronD>({ ...d, id }, SANA_MAYDONLARI);
  return { ...b, tarix: ((d.tarix as Record<string, unknown>[]) ?? []).map((t) => dateGa<TarixD>(t, ["vaqt"])) };
}

// ---- Baza ----
type Db = {
  collection(p: string): {
    doc(id?: string): { set(d: Record<string, unknown>): Promise<void>; delete(): Promise<void> };
    onSnapshot(n: (q: { docs: { id: string; data(): Record<string, unknown> | undefined }[] }) => void, e?: (x: { code: string; message: string }) => void): () => void;
  };
  doc(p: string): { onSnapshot(n: (d: { exists: boolean; data(): Record<string, unknown> | undefined }) => void, e?: (x: { code: string; message: string }) => void): () => void };
};
let db: Db | null = null;

declare global {
  interface Window {
    claude?: { use(name: string): Promise<unknown> };
  }
}

export async function ulanish() {
  const vaqtTugadi = setTimeout(() => {
    if (s.holat === "yuklanmoqda") {
      s = { ...s, holat: "xato", xato: "Ma'lumotlar 10 soniyada yuklanmadi. Sahifani yangilang." };
      xabarBer();
    }
  }, 10000);
  try {
    db = window.claude ? ((await window.claude.use("db")) as Db | null) : null;
  } catch {
    db = null;
  }
  if (!db) {
    clearTimeout(vaqtTugadi);
    s = { ...s, holat: "kirish_kerak" };
    xabarBer();
    return;
  }
  const kelgan = new Set<string>();
  const tayyor = (k: string) => {
    kelgan.add(k);
    if (kelgan.size >= 6 && s.holat === "yuklanmoqda") {
      clearTimeout(vaqtTugadi);
      s = { ...s, holat: "tayyor" };
    }
    xabarBer();
  };
  const xato = (e: { code: string; message: string }) => {
    clearTimeout(vaqtTugadi);
    s = { ...s, holat: "xato", xato: `Baza xatosi: ${e.message || e.code}` };
    xabarBer();
  };
  db.collection("joylar").onSnapshot((q) => {
    s = { ...s, joylar: q.docs.map((d) => joyOq(d.id, d.data() ?? {})) };
    tayyor("joylar");
  }, xato);
  db.collection("bronlar").onSnapshot((q) => {
    s = { ...s, bronlar: q.docs.map((d) => bronOq(d.id, d.data() ?? {})) };
    tayyor("bronlar");
  }, xato);
  db.collection("sharhlar").onSnapshot((q) => {
    s = { ...s, sharhlar: q.docs.map((d) => dateGa<SharhD>({ ...d.data(), id: d.id }, ["yaratilgan"])) };
    tayyor("sharhlar");
  }, xato);
  db.collection("tashriflar").onSnapshot((q) => {
    s = { ...s, tashriflar: q.docs.map((d) => dateGa<TashrifD>({ ...d.data(), id: d.id }, ["yaratilgan"])) };
    tayyor("tashriflar");
  }, xato);
  db.collection("profillar").onSnapshot((q) => {
    s = { ...s, profillar: q.docs.map((d) => d.data() as unknown as ProfilD) };
    tayyor("profillar");
  }, xato);
  db.doc("stat/asos").onSnapshot((d) => {
    s = { ...s, statAsos: ((d.data()?.kunlar as StatAsos) ?? {}) };
    tayyor("stat");
  }, xato);
}

async function yoz(kolleksiya: string, id: string, data: Record<string, unknown>) {
  if (!db) throw new Error("Baza ulanmagan");
  const { id: _, ...qolgan } = data;
  void _;
  await db.collection(kolleksiya).doc(id).set(jsonGa(qolgan));
}
async function ochir(kolleksiya: string, id: string) {
  if (!db) throw new Error("Baza ulanmagan");
  await db.collection(kolleksiya).doc(id).delete();
}

export function yangiId(prefiks = "") {
  return prefiks + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ---- Mutatsiyalar (xotira + baza) ----
export async function joySaqlaD(j: JoyD) {
  const bor = s.joylar.some((x) => x.id === j.id);
  s = { ...s, joylar: bor ? s.joylar.map((x) => (x.id === j.id ? j : x)) : [...s.joylar, j] };
  xabarBer();
  await yoz("joylar", j.id, j as unknown as Record<string, unknown>);
}
export async function joyOchirD(id: string) {
  s = { ...s, joylar: s.joylar.filter((x) => x.id !== id) };
  xabarBer();
  await ochir("joylar", id);
}
export async function bronSaqlaD(b: BronD) {
  const bor = s.bronlar.some((x) => x.id === b.id);
  s = { ...s, bronlar: bor ? s.bronlar.map((x) => (x.id === b.id ? b : x)) : [...s.bronlar, b] };
  xabarBer();
  await yoz("bronlar", b.id, b as unknown as Record<string, unknown>);
}
export async function bronOchirD(id: string) {
  const sh = s.sharhlar.find((x) => x.bronId === id);
  s = { ...s, bronlar: s.bronlar.filter((x) => x.id !== id), sharhlar: s.sharhlar.filter((x) => x.bronId !== id) };
  xabarBer();
  await ochir("bronlar", id);
  if (sh) await ochir("sharhlar", sh.id);
}
export async function sharhSaqlaD(x: SharhD) {
  const bor = s.sharhlar.some((y) => y.id === x.id);
  s = { ...s, sharhlar: bor ? s.sharhlar.map((y) => (y.id === x.id ? x : y)) : [...s.sharhlar, x] };
  xabarBer();
  await yoz("sharhlar", x.id, x as unknown as Record<string, unknown>);
}
export async function sharhOchirD(id: string) {
  s = { ...s, sharhlar: s.sharhlar.filter((x) => x.id !== id) };
  xabarBer();
  await ochir("sharhlar", id);
}
export async function tashrifYozD(t: TashrifD) {
  s = { ...s, tashriflar: [...s.tashriflar, t] };
  xabarBer();
  try {
    await yoz("tashriflar", t.id, t as unknown as Record<string, unknown>);
  } catch {
    /* statistika yozuvi yo'qolsa ham sahifa ishlaydi */
  }
}

export async function profilSaqlaD(p: ProfilD) {
  const bor = s.profillar.some((x) => x.telefon === p.telefon);
  s = { ...s, profillar: bor ? s.profillar.map((x) => (x.telefon === p.telefon ? p : x)) : [...s.profillar, p] };
  xabarBer();
  if (!db) throw new Error("Baza ulanmagan");
  await db.collection("profillar").doc(p.telefon.replace(/\D/g, "")).set(jsonGa(p));
}
