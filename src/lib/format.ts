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

/**
 * O'zbekiston davlat raqami. Taniqli formatlar chiroyli ko'rinishga keltiriladi:
 *  - "01 A 123 BC" (jismoniy shaxs), "01 123 ABC" (yuridik shaxs)
 *  - uzun, 6 raqamli (yashil/sariq va boshqa maxsus raqamlar): "01 H 123456", "01 123456"
 * Boshqa formatlar: viloyat kodi (2 raqam) + 5–8 belgi (kamida 4 tasi raqam) qabul qilinadi.
 */
export function davlatRaqamiNormal(kirish: string): string | null {
  const r = kirish.toUpperCase().replace(/[^0-9A-Z]/g, "");
  let m = r.match(/^(\d{2})([A-Z])(\d{3})([A-Z]{2})$/);
  if (m) return `${m[1]} ${m[2]} ${m[3]} ${m[4]}`;
  m = r.match(/^(\d{2})(\d{3})([A-Z]{3})$/);
  if (m) return `${m[1]} ${m[2]} ${m[3]}`;
  m = r.match(/^(\d{2})([A-Z]{1,2})(\d{6})$/);
  if (m) return `${m[1]} ${m[2]} ${m[3]}`;
  m = r.match(/^(\d{2})(\d{6})$/);
  if (m) return `${m[1]} ${m[2]}`;
  // Zaxira: viloyat kodi + 5–8 belgi, ulardan kamida 4 tasi raqam (bitta raqami tushib qolgan oddiy raqam o'tmasin)
  if (/^\d{2}[0-9A-Z]{5,8}$/.test(r) && (r.slice(2).match(/\d/g)?.length ?? 0) >= 4) {
    return kirish.toUpperCase().replace(/[^0-9A-Z ]/g, "").replace(/\s+/g, " ").trim();
  }
  return null;
}
