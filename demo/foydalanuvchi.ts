/** Test rejimi holati: har bir ko'ruvchining brauzerida (localStorage) saqlanadi */
import { useSyncExternalStore } from "react";
import type { Rol } from "@/lib/turlar";

export interface Foydalanuvchi {
  rol: Rol;
  hamkorJoyId: string | null;
  mijozTelefon: string | null;
}
const KALIT = "demo_foydalanuvchi";
let f: Foydalanuvchi = { rol: "MIJOZ", hamkorJoyId: null, mijozTelefon: null };
try {
  f = { ...f, ...JSON.parse(localStorage.getItem(KALIT) || "{}") };
} catch {
  /* bo'sh */
}
const t = new Set<() => void>();

export function joriy(): Foydalanuvchi {
  return f;
}
export function ornat(o: Partial<Foydalanuvchi>) {
  f = { ...f, ...o };
  try {
    localStorage.setItem(KALIT, JSON.stringify(f));
  } catch {
    /* saqlanmasa ham ishlaydi */
  }
  t.forEach((x) => x());
}
export function useFoydalanuvchi() {
  return useSyncExternalStore(
    (x) => {
      t.add(x);
      return () => t.delete(x);
    },
    () => f,
    () => f,
  );
}
