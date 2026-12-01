/**
 * Bo'sh vaqtlarni hisoblash. Sof funksiyalar: bazaga murojaat qilmaydi,
 * shuning uchun testlar bilan to'liq tekshiriladi.
 *
 *  SOROV      – ish soatlari ichidagi har qadam (masalan, 30 daq) so'rash uchun ochiq.
 *               Bandlik tekshirilmaydi, hamkor o'zi qaror qiladi.
 *  AJRATILGAN – faqat hamkor belgilagan vaqtlar; har vaqtning sig'imi bor.
 *  TOLIQ      – ish soatlari + bokslar/ustalar. Xizmat davomiyligi bo'yicha
 *               kesishmaydigan bo'sh boks topilsa, vaqt bo'sh.
 */
import type { Daraja } from "../turlar";
import { daqiqaVaqt, haftaKuni, vaqtDaqiqa } from "../vaqt";

export interface JadvalJoy {
  bronDarajasi: Daraja;
  qadamDaqiqa: number;
  ishVaqtlari: { haftaKuni: number; ochilish: string; yopilish: string }[];
  ajratilganVaqtlar: { vaqt: string; sigim: number }[];
  resurslar: { id: string; faol: boolean }[];
}

export interface MavjudBron {
  vaqt: string;
  tugashVaqti: string;
  resursId: string | null;
}

export interface VaqtVarianti {
  vaqt: string;
  bosh: boolean;
  resursId: string | null;
  /** Bo'sh joylar soni (AJRATILGAN va TOLIQ uchun) */
  qoldi?: number;
}

export interface HozirT {
  sana: string;
  daqiqa: number;
}

export function kunJadvali(joy: Pick<JadvalJoy, "ishVaqtlari">, sana: string) {
  const k = haftaKuni(sana);
  const iv = joy.ishVaqtlari.find((x) => x.haftaKuni === k);
  if (!iv) return null;
  const ochilish = vaqtDaqiqa(iv.ochilish);
  const yopilish = vaqtDaqiqa(iv.yopilish);
  if (yopilish <= ochilish) return null;
  return { ochilish, yopilish };
}

/**
 * Xizmat tugash vaqti. Xizmat butun ish kunidan uzun bo'lsa (masalan, keramik
 * qoplama), mashina kun oxirigacha qoladi deb hisoblanadi.
 */
export function tugashDaqiqa(boshlanish: number, davomiylik: number, yopilish: number) {
  return Math.min(boshlanish + davomiylik, yopilish);
}

/** Qadam bo'yicha boshlanish vaqtlari */
function qadamliVaqtlar(ochilish: number, yopilish: number, qadam: number, davomiylik: number) {
  const natija: number[] = [];
  if (davomiylik >= yopilish - ochilish) return [ochilish];
  for (let t = ochilish; t + davomiylik <= yopilish; t += qadam) natija.push(t);
  return natija;
}

function kesishadi(a1: number, a2: number, b1: number, b2: number) {
  return a1 < b2 && b1 < a2;
}

export function vaqtVariantlari(opts: {
  joy: JadvalJoy;
  davomiylik: number;
  sana: string;
  bronlar: MavjudBron[];
  hozir: HozirT;
  minOldindan: number;
}): VaqtVarianti[] {
  const { joy, davomiylik, sana, bronlar, hozir, minOldindan } = opts;
  if (sana < hozir.sana) return [];
  const kun = kunJadvali(joy, sana);
  if (!kun) return [];
  const engErta = sana === hozir.sana ? hozir.daqiqa + minOldindan : -1;
  const qadam = Math.max(10, joy.qadamDaqiqa || 30);

  if (joy.bronDarajasi === "AJRATILGAN") {
    return joy.ajratilganVaqtlar
      .map((a) => ({ ...a, d: vaqtDaqiqa(a.vaqt) }))
      .filter((a) => a.d >= kun.ochilish && a.d < kun.yopilish && a.d >= engErta)
      .sort((a, b) => a.d - b.d)
      .map((a) => {
        const band = bronlar.filter((b) => b.vaqt === a.vaqt).length;
        const qoldi = Math.max(0, a.sigim - band);
        return { vaqt: a.vaqt, bosh: qoldi > 0, resursId: null, qoldi };
      });
  }

  const boshlar = qadamliVaqtlar(kun.ochilish, kun.yopilish, qadam, davomiylik).filter(
    (t) => t >= engErta,
  );

  if (joy.bronDarajasi === "SOROV") {
    return boshlar.map((t) => ({ vaqt: daqiqaVaqt(t), bosh: true, resursId: null }));
  }

  // TOLIQ
  const resurslar = joy.resurslar.filter((r) => r.faol);
  return boshlar.map((t) => {
    const oxiri = tugashDaqiqa(t, davomiylik, kun.yopilish);
    const kesishganlar = bronlar.filter((b) =>
      kesishadi(t, oxiri, vaqtDaqiqa(b.vaqt), vaqtDaqiqa(b.tugashVaqti)),
    );
    if (resurslar.length === 0) {
      // Boks kiritilmagan bo'lsa, joy bir vaqtda bitta mashina qabul qiladi deb olinadi
      const bosh = kesishganlar.length === 0;
      return { vaqt: daqiqaVaqt(t), bosh, resursId: null, qoldi: bosh ? 1 : 0 };
    }
    const bandIdlar = new Set(kesishganlar.map((b) => b.resursId).filter(Boolean));
    const biriktirilmagan = kesishganlar.filter((b) => !b.resursId).length;
    const boshResurslar = resurslar.filter((r) => !bandIdlar.has(r.id));
    const qoldi = Math.max(0, boshResurslar.length - biriktirilmagan);
    return {
      vaqt: daqiqaVaqt(t),
      bosh: qoldi > 0,
      resursId: qoldi > 0 ? boshResurslar[biriktirilmagan].id : null,
      qoldi,
    };
  });
}

/** Bron uchun tugash vaqtini hisoblaydi ("HH:MM") */
export function tugashVaqti(joy: Pick<JadvalJoy, "ishVaqtlari">, sana: string, vaqt: string, davomiylik: number) {
  const kun = kunJadvali(joy, sana);
  const b = vaqtDaqiqa(vaqt);
  const oxiri = kun ? tugashDaqiqa(b, davomiylik, kun.yopilish) : b + davomiylik;
  return daqiqaVaqt(Math.min(oxiri, 23 * 60 + 59));
}

/** Kun bo'laklari: Ertalab / Kunduzi / Kechqurun */
export function kunBolagi(vaqt: string): "ERTALAB" | "KUNDUZI" | "KECHQURUN" {
  const d = vaqtDaqiqa(vaqt);
  if (d < 12 * 60) return "ERTALAB";
  if (d < 17 * 60) return "KUNDUZI";
  return "KECHQURUN";
}
