"use client";

import { useSyncExternalStore } from "react";

/** Taqqoslash ro'yxati (joy slug'lari) brauzerda saqlanadi */
const KALIT = "taqqoslash";
export const TAQQOSLASH_MAX = 3;
const BOSH: string[] = [];
let kesh: string[] | null = null;
const tinglovchilar = new Set<() => void>();

function oqi(): string[] {
  if (kesh) return kesh;
  try {
    const v = JSON.parse(localStorage.getItem(KALIT) || "[]");
    kesh = Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, TAQQOSLASH_MAX) : [];
  } catch {
    kesh = [];
  }
  return kesh;
}

function yoz(v: string[]) {
  kesh = v;
  try {
    localStorage.setItem(KALIT, JSON.stringify(v));
  } catch {
    /* saqlab bo'lmasa ham sahifa ishlayveradi */
  }
  tinglovchilar.forEach((t) => t());
}

export function taqqoslashAlmashtir(slug: string): "qoshildi" | "olib_tashlandi" | "toldi" {
  const r = oqi();
  if (r.includes(slug)) {
    yoz(r.filter((s) => s !== slug));
    return "olib_tashlandi";
  }
  if (r.length >= TAQQOSLASH_MAX) return "toldi";
  yoz([...r, slug]);
  return "qoshildi";
}

export function taqqoslashTozala() {
  yoz([]);
}

export function taqqoslashOrnat(v: string[]) {
  yoz(v.slice(0, TAQQOSLASH_MAX));
}

export function useTaqqoslash() {
  return useSyncExternalStore(
    (t) => {
      tinglovchilar.add(t);
      return () => tinglovchilar.delete(t);
    },
    oqi,
    () => BOSH,
  );
}
