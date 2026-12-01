import { describe, expect, it } from "vitest";
import { davlatRaqamiNormal } from "@/lib/format";

describe("davlat raqami", () => {
  it("ikki formatni qabul qiladi va formatlaydi", () => {
    expect(davlatRaqamiNormal("01a123bc")).toBe("01 A 123 BC");
    expect(davlatRaqamiNormal("01 123 ABC")).toBe("01 123 ABC");
    expect(davlatRaqamiNormal(" 10 z 777 zz ")).toBe("10 Z 777 ZZ");
  });
  it("uzun 6 raqamli raqamlarni qabul qiladi", () => {
    expect(davlatRaqamiNormal("01h123456")).toBe("01 H 123456");
    expect(davlatRaqamiNormal("01 UN 123456")).toBe("01 UN 123456");
    expect(davlatRaqamiNormal("01 123456")).toBe("01 123456");
  });
  it("boshqa formatlar: viloyat kodi + 7–10 belgi", () => {
    expect(davlatRaqamiNormal("01 T 1234")).toBe("01 T 1234");
  });
  it("noto'g'ri raqamni rad etadi", () => {
    expect(davlatRaqamiNormal("")).toBeNull();
    expect(davlatRaqamiNormal("ABC")).toBeNull();
    expect(davlatRaqamiNormal("01 A 12 BC")).toBeNull();
  });
});
