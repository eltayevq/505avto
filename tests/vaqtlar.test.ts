import { describe, expect, it } from "vitest";
import { vaqtVariantlari, tugashVaqti, type JadvalJoy } from "@/lib/bron/vaqtlar";
import { haftaKuni, sanaQosh, toshkentHozir, toshkentLahza } from "@/lib/vaqt";

// 2026-12-07 — dushanba
const DUSHANBA = "2026-12-07";
const YAKSHANBA = "2026-12-13";
const ERTAROQ = { sana: "2026-12-01", daqiqa: 9 * 60 };

const ishKunlari = [1, 2, 3, 4, 5, 6].map((k) => ({ haftaKuni: k, ochilish: "09:00", yopilish: "19:00" }));

function joy(q: Partial<JadvalJoy>): JadvalJoy {
  return {
    bronDarajasi: "SOROV",
    qadamDaqiqa: 30,
    ishVaqtlari: ishKunlari,
    ajratilganVaqtlar: [],
    resurslar: [],
    ...q,
  };
}

describe("vaqt yordamchilari", () => {
  it("hafta kunini to'g'ri aniqlaydi", () => {
    expect(haftaKuni(DUSHANBA)).toBe(1);
    expect(haftaKuni(YAKSHANBA)).toBe(7);
    expect(sanaQosh("2026-12-31", 1)).toBe("2027-01-01");
  });
  it("Toshkent vaqtiga o'giradi (UTC+5)", () => {
    expect(toshkentHozir(new Date("2026-12-01T20:30:00Z"))).toMatchObject({ sana: "2026-12-02", vaqt: "01:30" });
    expect(toshkentLahza("2026-12-02", "01:30").toISOString()).toBe("2026-12-01T20:30:00.000Z");
  });
});

describe("SOROV", () => {
  it("ish soatlari ichida har 30 daqiqani taklif qiladi", () => {
    const v = vaqtVariantlari({ joy: joy({}), davomiylik: 60, sana: DUSHANBA, bronlar: [], hozir: ERTAROQ, minOldindan: 30 });
    expect(v[0].vaqt).toBe("09:00");
    expect(v.at(-1)!.vaqt).toBe("18:00"); // 18:00 + 60 daq = 19:00
    expect(v.every((x) => x.bosh)).toBe(true);
  });
  it("dam olish kuni bo'sh vaqt yo'q", () => {
    expect(vaqtVariantlari({ joy: joy({}), davomiylik: 30, sana: YAKSHANBA, bronlar: [], hozir: ERTAROQ, minOldindan: 30 })).toEqual([]);
  });
  it("bugun uchun o'tib ketgan vaqtlarni ko'rsatmaydi", () => {
    const v = vaqtVariantlari({
      joy: joy({}),
      davomiylik: 30,
      sana: DUSHANBA,
      bronlar: [],
      hozir: { sana: DUSHANBA, daqiqa: 14 * 60 + 10 },
      minOldindan: 30,
    });
    expect(v[0].vaqt).toBe("15:00");
  });
  it("o'tgan kunga bron yo'q", () => {
    expect(vaqtVariantlari({ joy: joy({}), davomiylik: 30, sana: "2026-11-30", bronlar: [], hozir: ERTAROQ, minOldindan: 0 })).toEqual([]);
  });
});

describe("AJRATILGAN", () => {
  const j = joy({
    bronDarajasi: "AJRATILGAN",
    ajratilganVaqtlar: [
      { vaqt: "16:00", sigim: 1 },
      { vaqt: "10:00", sigim: 2 },
      { vaqt: "13:00", sigim: 1 },
      { vaqt: "20:00", sigim: 1 }, // ish vaqtidan tashqarida
    ],
  });
  it("faqat belgilangan vaqtlarni tartib bilan ko'rsatadi", () => {
    const v = vaqtVariantlari({ joy: j, davomiylik: 30, sana: DUSHANBA, bronlar: [], hozir: ERTAROQ, minOldindan: 30 });
    expect(v.map((x) => x.vaqt)).toEqual(["10:00", "13:00", "16:00"]);
  });
  it("sig'im to'lsa vaqt band bo'ladi", () => {
    const bronlar = [
      { vaqt: "10:00", tugashVaqti: "10:30", resursId: null },
      { vaqt: "13:00", tugashVaqti: "13:30", resursId: null },
    ];
    const v = vaqtVariantlari({ joy: j, davomiylik: 30, sana: DUSHANBA, bronlar, hozir: ERTAROQ, minOldindan: 30 });
    expect(v.find((x) => x.vaqt === "10:00")).toMatchObject({ bosh: true, qoldi: 1 });
    expect(v.find((x) => x.vaqt === "13:00")).toMatchObject({ bosh: false, qoldi: 0 });
  });
});

describe("TOLIQ", () => {
  const j = joy({ bronDarajasi: "TOLIQ", resurslar: [{ id: "b1", faol: true }, { id: "b2", faol: true }, { id: "b3", faol: false }] });

  it("bo'sh boksni biriktiradi", () => {
    const bronlar = [{ vaqt: "10:00", tugashVaqti: "11:00", resursId: "b1" }];
    const v = vaqtVariantlari({ joy: j, davomiylik: 60, sana: DUSHANBA, bronlar, hozir: ERTAROQ, minOldindan: 30 });
    expect(v.find((x) => x.vaqt === "10:00")).toMatchObject({ bosh: true, resursId: "b2", qoldi: 1 });
    expect(v.find((x) => x.vaqt === "11:00")).toMatchObject({ bosh: true, qoldi: 2 });
  });

  it("barcha faol bokslar band bo'lsa vaqt band", () => {
    const bronlar = [
      { vaqt: "10:00", tugashVaqti: "11:00", resursId: "b1" },
      { vaqt: "10:30", tugashVaqti: "11:30", resursId: "b2" },
    ];
    const v = vaqtVariantlari({ joy: j, davomiylik: 60, sana: DUSHANBA, bronlar, hozir: ERTAROQ, minOldindan: 30 });
    // 09:30–10:30 b1 bilan kesishadi, b2 bo'sh
    expect(v.find((x) => x.vaqt === "09:30")).toMatchObject({ bosh: true, resursId: "b2" });
    // 10:00–11:00 ikkala boks bilan kesishadi
    expect(v.find((x) => x.vaqt === "10:00")).toMatchObject({ bosh: false });
    // 10:30–11:30: b1 11:00 da bo'shaydi, lekin baribir kesishadi
    expect(v.find((x) => x.vaqt === "10:30")).toMatchObject({ bosh: false });
    expect(v.find((x) => x.vaqt === "11:00")).toMatchObject({ bosh: true, resursId: "b1" });
  });

  it("boksga biriktirilmagan bronlar ham sig'imni kamaytiradi", () => {
    const bronlar = [
      { vaqt: "10:00", tugashVaqti: "11:00", resursId: null },
      { vaqt: "10:00", tugashVaqti: "11:00", resursId: "b1" },
    ];
    const v = vaqtVariantlari({ joy: j, davomiylik: 60, sana: DUSHANBA, bronlar, hozir: ERTAROQ, minOldindan: 30 });
    expect(v.find((x) => x.vaqt === "10:00")).toMatchObject({ bosh: false });
  });

  it("ish kunidan uzun xizmat faqat ochilishda boshlanadi va kun oxirigacha band qiladi", () => {
    const v = vaqtVariantlari({ joy: j, davomiylik: 24 * 60, sana: DUSHANBA, bronlar: [], hozir: ERTAROQ, minOldindan: 30 });
    expect(v.map((x) => x.vaqt)).toEqual(["09:00"]);
    expect(tugashVaqti(j, DUSHANBA, "09:00", 24 * 60)).toBe("19:00");
  });

  it("boks kiritilmagan bo'lsa bir vaqtda bitta mashina", () => {
    const j2 = joy({ bronDarajasi: "TOLIQ" });
    const bronlar = [{ vaqt: "10:00", tugashVaqti: "11:00", resursId: null }];
    const v = vaqtVariantlari({ joy: j2, davomiylik: 60, sana: DUSHANBA, bronlar, hozir: ERTAROQ, minOldindan: 30 });
    expect(v.find((x) => x.vaqt === "10:30")!.bosh).toBe(false);
    expect(v.find((x) => x.vaqt === "11:00")!.bosh).toBe(true);
  });
});
