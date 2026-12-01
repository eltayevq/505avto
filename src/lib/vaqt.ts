/**
 * Vaqt bilan ishlash. Barcha sana va vaqtlar Toshkent vaqtida (UTC+5, yozgi vaqt yo'q)
 * "YYYY-MM-DD" va "HH:MM" satrlari ko'rinishida saqlanadi.
 */
import { HAFTA_KUNLARI, HAFTA_KUNLARI_QISQA, OYLAR } from "./matnlar";

const TOSHKENT_OFFSET_MS = 5 * 60 * 60 * 1000;

function ikki(n: number) {
  return String(n).padStart(2, "0");
}

export function vaqtDaqiqa(vaqt: string): number {
  const [s, d] = vaqt.split(":").map(Number);
  return s * 60 + d;
}

export function daqiqaVaqt(daqiqa: number): string {
  return `${ikki(Math.floor(daqiqa / 60))}:${ikki(daqiqa % 60)}`;
}

export function isVaqt(v: unknown): v is string {
  return typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
}

export function isSana(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/** Hozirgi Toshkent sanasi va vaqti */
export function toshkentHozir(hozir: Date = new Date()) {
  const t = new Date(hozir.getTime() + TOSHKENT_OFFSET_MS);
  const sana = t.toISOString().slice(0, 10);
  const daqiqa = t.getUTCHours() * 60 + t.getUTCMinutes();
  return { sana, daqiqa, vaqt: daqiqaVaqt(daqiqa) };
}

export function sanaQosh(sana: string, kun: number): string {
  const d = new Date(`${sana}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + kun);
  return d.toISOString().slice(0, 10);
}

/** 1 = Dushanba ... 7 = Yakshanba */
export function haftaKuni(sana: string): number {
  const k = new Date(`${sana}T00:00:00Z`).getUTCDay();
  return k === 0 ? 7 : k;
}

/** Toshkent vaqtidagi sana va vaqtni aniq lahzaga (Date) aylantiradi */
export function toshkentLahza(sana: string, vaqt: string): Date {
  return new Date(new Date(`${sana}T${vaqt}:00Z`).getTime() - TOSHKENT_OFFSET_MS);
}

/** Date -> Toshkent bo'yicha { sana, vaqt } */
export function lahzaToshkent(d: Date) {
  return toshkentHozir(d);
}

/** "5-dekabr, juma" */
export function sanaMatn(sana: string, haftaBilan = true): string {
  const [, oy, kun] = sana.split("-").map(Number);
  const asos = `${kun}-${OYLAR[oy - 1]}`;
  return haftaBilan ? `${asos}, ${HAFTA_KUNLARI[haftaKuni(sana) - 1].toLowerCase()}` : asos;
}

/** Karta sarlavhasi uchun: { kun: "05", oy: "dek", hafta: "Ju" } */
export function sanaQismlar(sana: string) {
  const [, oy, kun] = sana.split("-").map(Number);
  return {
    kun: ikki(kun),
    oy: OYLAR[oy - 1].slice(0, 3),
    oyToliq: OYLAR[oy - 1],
    hafta: HAFTA_KUNLARI_QISQA[haftaKuni(sana) - 1],
    haftaToliq: HAFTA_KUNLARI[haftaKuni(sana) - 1],
  };
}

/** Bugun / Ertaga / 5-dekabr */
export function nisbiySana(sana: string, bugun = toshkentHozir().sana): string {
  if (sana === bugun) return "Bugun";
  if (sana === sanaQosh(bugun, 1)) return "Ertaga";
  if (sana === sanaQosh(bugun, -1)) return "Kecha";
  return sanaMatn(sana, false);
}

/** Date -> "1-dekabr, 14:05" (Toshkent vaqti) */
export function lahzaMatn(d: Date): string {
  const t = toshkentHozir(d);
  return `${sanaMatn(t.sana, false)}, ${t.vaqt}`;
}

/** "5 daqiqa oldin" */
export function qanchaOldin(d: Date, hozir: Date = new Date()): string {
  const farq = Math.max(0, Math.round((hozir.getTime() - d.getTime()) / 60000));
  if (farq < 1) return "hozirgina";
  if (farq < 60) return `${farq} daqiqa oldin`;
  const soat = Math.floor(farq / 60);
  if (soat < 24) return `${soat} soat oldin`;
  const kun = Math.floor(soat / 24);
  if (kun < 30) return `${kun} kun oldin`;
  return lahzaMatn(d);
}

export function salomlashuv(daqiqa = toshkentHozir().daqiqa): string {
  if (daqiqa < 5 * 60) return "Xayrli tun";
  if (daqiqa < 11 * 60) return "Xayrli tong";
  if (daqiqa < 17 * 60) return "Xayrli kun";
  return "Xayrli kech";
}
