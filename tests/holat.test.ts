import { describe, expect, it } from "vitest";
import { kechikkanmi, mumkinOtishlar, otishMumkinmi } from "@/lib/bron/holat";

describe("holat o'tishlari", () => {
  it("hamkor so'rovga uch xil javob bera oladi", () => {
    expect(mumkinOtishlar("KUTILMOQDA", "HAMKOR").sort()).toEqual(
      ["RAD_ETILDI", "TASDIQLANDI", "VAQT_TAKLIF_QILINDI"].sort(),
    );
  });
  it("mijoz so'rovni faqat bekor qila oladi", () => {
    expect(mumkinOtishlar("KUTILMOQDA", "MIJOZ")).toEqual(["BEKOR_QILINDI"]);
  });
  it("taklif qilingan vaqtni faqat mijoz tasdiqlaydi", () => {
    expect(otishMumkinmi("VAQT_TAKLIF_QILINDI", "TASDIQLANDI", "MIJOZ")).toBe(true);
    expect(otishMumkinmi("VAQT_TAKLIF_QILINDI", "TASDIQLANDI", "HAMKOR")).toBe(false);
  });
  it("yakunlangan bronni hamkor va mijoz o'zgartira olmaydi, admin esa oladi", () => {
    expect(mumkinOtishlar("YAKUNLANDI", "HAMKOR")).toEqual([]);
    expect(mumkinOtishlar("YAKUNLANDI", "MIJOZ")).toEqual([]);
    expect(otishMumkinmi("YAKUNLANDI", "TASDIQLANDI", "ADMIN")).toBe(true);
  });
  it("mijoz o'z bronini yakunlangan deb belgilay olmaydi", () => {
    expect(otishMumkinmi("TASDIQLANDI", "YAKUNLANDI", "MIJOZ")).toBe(false);
  });
  it("15 daqiqa o'tgan so'rov kechikkan hisoblanadi", () => {
    const hozir = new Date("2026-12-01T10:00:00Z");
    expect(kechikkanmi({ holat: "KUTILMOQDA", javobMuddati: new Date("2026-12-01T09:59:00Z") }, hozir)).toBe(true);
    expect(kechikkanmi({ holat: "KUTILMOQDA", javobMuddati: new Date("2026-12-01T10:05:00Z") }, hozir)).toBe(false);
    expect(kechikkanmi({ holat: "TASDIQLANDI", javobMuddati: new Date("2026-12-01T09:00:00Z") }, hozir)).toBe(false);
  });
});
