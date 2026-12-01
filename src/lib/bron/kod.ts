const BELGILAR = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Mijozga beriladigan qisqa bron kodi, masalan "B-7KX42Q" */
export function bronKodi(tasodif: () => number = Math.random): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += BELGILAR[Math.floor(tasodif() * BELGILAR.length)];
  return `B-${s}`;
}
