import { isSana, isVaqt, sanaQosh, toshkentHozir, vaqtDaqiqa } from "@/lib/vaqt";
import { RESURS_TURLARI, type Holat } from "@/lib/turlar";
import { joySaqlaD, ombor, sharhSaqlaD, yangiId } from "../store";
import { AmalXatosi, bajar, bronTop, holatniOzgartir, joyEgasiTalab, type FormHolat } from "./umumiy";

function egasi(bronId: string) {
  const b = bronTop(bronId);
  return { bron: b, kim: joyEgasiTalab(b.joyId) };
}
function joy(joyId: string) {
  joyEgasiTalab(joyId);
  const j = ombor().joylar.find((x) => x.id === joyId);
  if (!j) throw new AmalXatosi("Joy topilmadi");
  return j;
}

export async function sorovniQabulQil(bronId: string) {
  return bajar(async () => {
    const { kim } = egasi(bronId);
    await holatniOzgartir({ bronId, yangi: "TASDIQLANDI", kim, izoh: "So'rov qabul qilindi" });
  });
}

export async function sorovniRadEt(bronId: string, sabab: string) {
  return bajar(async () => {
    const { kim } = egasi(bronId);
    const s = sabab.trim().slice(0, 200);
    if (!s) throw new AmalXatosi("Rad etish sababini yozing — mijoz uni ko'radi");
    await holatniOzgartir({ bronId, yangi: "RAD_ETILDI", kim, izoh: s, qoshimcha: { hamkorIzohi: s } });
  });
}

export async function vaqtTaklifQil(bronId: string, sana: string, vaqt: string, izoh: string) {
  return bajar(async () => {
    const { bron, kim } = egasi(bronId);
    if (!isSana(sana) || !isVaqt(vaqt)) throw new AmalXatosi("Sana va vaqtni to'g'ri kiriting");
    const h = toshkentHozir();
    if (sana + vaqt <= h.sana + h.vaqt) throw new AmalXatosi("O'tib ketgan vaqtni taklif qilib bo'lmaydi");
    if (sana > sanaQosh(h.sana, 30)) throw new AmalXatosi("30 kundan uzoq vaqtni taklif qilib bo'lmaydi");
    if (sana === bron.sana && vaqt === bron.vaqt) throw new AmalXatosi("Bu mijoz so'ragan vaqtning o'zi");
    const iz = izoh.trim().slice(0, 200) || null;
    await holatniOzgartir({
      bronId, yangi: "VAQT_TAKLIF_QILINDI", kim,
      izoh: `Taklif: ${sana} ${vaqt}${iz ? ` · ${iz}` : ""}`,
      qoshimcha: { taklifSana: sana, taklifVaqt: vaqt, hamkorIzohi: iz },
    });
  });
}

export async function bronHolatiniYangila(bronId: string, yangi: Holat, izoh?: string) {
  return bajar(async () => {
    const { kim } = egasi(bronId);
    if (!["JARAYONDA", "YAKUNLANDI", "KELMADI", "BEKOR_QILINDI"].includes(yangi)) throw new AmalXatosi("Noto'g'ri holat");
    const iz = izoh?.trim().slice(0, 200);
    if (yangi === "BEKOR_QILINDI" && !iz) throw new AmalXatosi("Bekor qilish sababini yozing — mijoz uni ko'radi");
    const standart: Partial<Record<Holat, string>> = {
      JARAYONDA: "Mijoz keldi, xizmat boshlandi",
      YAKUNLANDI: "Xizmat yakunlandi",
      KELMADI: "Mijoz belgilangan vaqtda kelmadi",
    };
    await holatniOzgartir({ bronId, yangi, kim, izoh: iz || standart[yangi] });
  });
}

export async function ishVaqtlariniSaqla(joyId: string, _: FormHolat, fd: FormData): Promise<FormHolat> {
  return bajar(async () => {
    const j = joy(joyId);
    const qatorlar = [];
    for (let k = 1; k <= 7; k++) {
      if (fd.get(`ochiq_${k}`) !== "on") continue;
      const o = String(fd.get(`ochilish_${k}`) || "");
      const y = String(fd.get(`yopilish_${k}`) || "");
      if (!isVaqt(o) || !isVaqt(y)) throw new AmalXatosi("Vaqtni SS:DD ko'rinishida kiriting");
      if (vaqtDaqiqa(y) - vaqtDaqiqa(o) < 60) throw new AmalXatosi("Yopilish vaqti ochilishdan kamida 1 soat keyin bo'lsin");
      qatorlar.push({ haftaKuni: k, ochilish: o, yopilish: y });
    }
    if (!qatorlar.length) throw new AmalXatosi("Kamida bitta ish kuni bo'lishi kerak");
    await joySaqlaD({ ...j, ishVaqtlari: qatorlar, yangilangan: new Date() });
  });
}

export async function qadamniSaqla(joyId: string, qadam: number) {
  return bajar(async () => {
    const j = joy(joyId);
    if (![15, 20, 30, 45, 60].includes(qadam)) throw new AmalXatosi("Noto'g'ri qadam");
    await joySaqlaD({ ...j, qadamDaqiqa: qadam });
  });
}

export async function ajratilganVaqtQosh(joyId: string, vaqt: string, sigim: number) {
  return bajar(async () => {
    const j = joy(joyId);
    if (!isVaqt(vaqt)) throw new AmalXatosi("Vaqtni tanlang");
    if (!Number.isInteger(sigim) || sigim < 1 || sigim > 20) throw new AmalXatosi("Sig'im 1 dan 20 gacha bo'lsin");
    const bor = j.ajratilganVaqtlar.find((a) => a.vaqt === vaqt);
    const ro = bor
      ? j.ajratilganVaqtlar.map((a) => (a.vaqt === vaqt ? { ...a, sigim } : a))
      : [...j.ajratilganVaqtlar, { id: yangiId("a"), vaqt, sigim }];
    await joySaqlaD({ ...j, ajratilganVaqtlar: ro.sort((a, b) => a.vaqt.localeCompare(b.vaqt)) });
  });
}

function vaqtEgasi(id: string) {
  const j = ombor().joylar.find((x) => x.ajratilganVaqtlar.some((a) => a.id === id) || x.resurslar.some((r) => r.id === id));
  if (!j) throw new AmalXatosi("Topilmadi");
  joyEgasiTalab(j.id);
  return j;
}

export async function ajratilganVaqtniOchir(id: string) {
  return bajar(async () => {
    const j = vaqtEgasi(id);
    await joySaqlaD({ ...j, ajratilganVaqtlar: j.ajratilganVaqtlar.filter((a) => a.id !== id) });
  });
}

export async function resursQosh(joyId: string, nom: string, tur: string) {
  return bajar(async () => {
    const j = joy(joyId);
    const n = nom.trim().slice(0, 40);
    if (!n) throw new AmalXatosi("Nomini yozing, masalan «4-boks»");
    if (!RESURS_TURLARI.includes(tur as never)) throw new AmalXatosi("Turini tanlang");
    await joySaqlaD({ ...j, resurslar: [...j.resurslar, { id: yangiId("r"), nom: n, tur, faol: true }] });
  });
}

export async function resursFaolligi(id: string, faol: boolean) {
  return bajar(async () => {
    const j = vaqtEgasi(id);
    await joySaqlaD({ ...j, resurslar: j.resurslar.map((r) => (r.id === id ? { ...r, faol } : r)) });
  });
}

export async function resursniOchir(id: string) {
  return bajar(async () => {
    const j = vaqtEgasi(id);
    const ishlatilgan = ombor().bronlar.some((b) => b.resursId === id);
    await joySaqlaD({
      ...j,
      resurslar: ishlatilgan ? j.resurslar.map((r) => (r.id === id ? { ...r, faol: false } : r)) : j.resurslar.filter((r) => r.id !== id),
    });
  });
}

export async function sharhgaJavob(sharhId: string, matn: string) {
  return bajar(async () => {
    const s = ombor().sharhlar.find((x) => x.id === sharhId);
    if (!s) throw new AmalXatosi("Sharh topilmadi");
    joyEgasiTalab(s.joyId);
    await sharhSaqlaD({ ...s, hamkorJavobi: matn.trim().slice(0, 500) || null });
  });
}
