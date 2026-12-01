export function narx(n: number): string {
  return `${n.toLocaleString("ru-RU").replace(/ |,/g, " ")} so'm`;
}

function raqam(n: number): string {
  return n.toLocaleString("ru-RU").replace(/ |,/g, " ");
}

export function narxOraligi(dan: number, gacha?: number | null): string {
  if (gacha && gacha > dan) return `${raqam(dan)} – ${raqam(gacha)} so'm`;
  return narx(dan);
}

export function davomiylik(daqiqa: number): string {
  const s = Math.floor(daqiqa / 60);
  const d = daqiqa % 60;
  if (s && d) return `${s} soat ${d} daq`;
  if (s) return `${s} soat`;
  return `${d} daq`;
}

/** +998 90 123 45 67 ko'rinishiga keltiradi; noto'g'ri bo'lsa null */
export function telefonNormal(kirish: string): string | null {
  let r = kirish.replace(/\D/g, "");
  if (r.length === 9) r = "998" + r;
  if (r.length !== 12 || !r.startsWith("998")) return null;
  return `+998 ${r.slice(3, 5)} ${r.slice(5, 8)} ${r.slice(8, 10)} ${r.slice(10, 12)}`;
}

export function foiz(qism: number, jami: number): string {
  if (!jami) return "0%";
  return `${Math.round((qism / jami) * 100)}%`;
}

export function slugYasash(matn: string): string {
  return matn
    .toLowerCase()
    .replace(/[ʻʼ'`’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
