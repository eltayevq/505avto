"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { AmalXatosi, holatniOzgartir, xatoMatni } from "@/lib/sorovlar/bronlar";
import { joyEgasiTalab } from "@/lib/testRejim";
import { isSana, isVaqt, sanaQosh, toshkentHozir, vaqtDaqiqa } from "@/lib/vaqt";
import type { Holat } from "@/lib/turlar";
import { RESURS_TURLARI } from "@/lib/turlar";
import type { FormHolat } from "./bron";

function yangila() {
  revalidatePath("/hamkor", "layout");
  revalidatePath("/admin", "layout");
}

async function bronVaEgasi(bronId: string) {
  const bron = await db.bron.findUnique({ where: { id: bronId } });
  if (!bron) throw new AmalXatosi("Bron topilmadi");
  const f = await joyEgasiTalab(bron.joyId);
  return { bron, kim: f.rol === "ADMIN" ? ("ADMIN" as const) : ("HAMKOR" as const) };
}

async function bajar(fn: () => Promise<unknown>): Promise<FormHolat> {
  try {
    await fn();
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  yangila();
  return { ok: true };
}

// ---------- So'rovlarga javob ----------

export async function sorovniQabulQil(bronId: string) {
  return bajar(async () => {
    const { kim } = await bronVaEgasi(bronId);
    await holatniOzgartir({ bronId, yangi: "TASDIQLANDI", kim, izoh: "So'rov qabul qilindi" });
  });
}

export async function sorovniRadEt(bronId: string, sabab: string) {
  return bajar(async () => {
    const { kim } = await bronVaEgasi(bronId);
    const s = sabab.trim().slice(0, 200);
    if (!s) throw new AmalXatosi("Rad etish sababini yozing — mijoz uni ko'radi");
    await holatniOzgartir({ bronId, yangi: "RAD_ETILDI", kim, izoh: s, qoshimcha: { hamkorIzohi: s } });
  });
}

export async function vaqtTaklifQil(bronId: string, sana: string, vaqt: string, izoh: string) {
  return bajar(async () => {
    const { bron, kim } = await bronVaEgasi(bronId);
    if (!isSana(sana) || !isVaqt(vaqt)) throw new AmalXatosi("Sana va vaqtni to'g'ri kiriting");
    const hozir = toshkentHozir();
    if (sana + vaqt <= hozir.sana + hozir.vaqt) throw new AmalXatosi("O'tib ketgan vaqtni taklif qilib bo'lmaydi");
    if (sana > sanaQosh(hozir.sana, 30)) throw new AmalXatosi("30 kundan uzoq vaqtni taklif qilib bo'lmaydi");
    if (sana === bron.sana && vaqt === bron.vaqt) throw new AmalXatosi("Bu mijoz so'ragan vaqtning o'zi");
    const iz = izoh.trim().slice(0, 200) || null;
    await holatniOzgartir({
      bronId,
      yangi: "VAQT_TAKLIF_QILINDI",
      kim,
      izoh: `Taklif: ${sana} ${vaqt}${iz ? ` · ${iz}` : ""}`,
      qoshimcha: { taklifSana: sana, taklifVaqt: vaqt, hamkorIzohi: iz },
    });
  });
}

/** Tasdiqlangan bron bo'yicha: mijoz keldi / yakunlandi / kelmadi / bekor */
export async function bronHolatiniYangila(bronId: string, yangi: Holat, izoh?: string) {
  return bajar(async () => {
    const { bron, kim } = await bronVaEgasi(bronId);
    if (!["JARAYONDA", "YAKUNLANDI", "KELMADI", "BEKOR_QILINDI"].includes(yangi)) {
      throw new AmalXatosi("Noto'g'ri holat");
    }
    // Keldi / yakunlandi / kelmadi faqat bron kuni yoki undan keyin belgilanadi
    const hozir = toshkentHozir();
    if (yangi !== "BEKOR_QILINDI" && bron.sana > hozir.sana) {
      throw new AmalXatosi("Bu holatni bron kuni belgilash mumkin");
    }
    if (yangi === "KELMADI" && bron.sana === hozir.sana && vaqtDaqiqa(bron.vaqt) > vaqtDaqiqa(hozir.vaqt)) {
      throw new AmalXatosi("Bron vaqti hali kelmagan");
    }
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

// ---------- Jadval sozlamalari ----------

export async function ishVaqtlariniSaqla(joyId: string, _: FormHolat, fd: FormData): Promise<FormHolat> {
  return bajar(async () => {
    await joyEgasiTalab(joyId);
    const qatorlar: { haftaKuni: number; ochilish: string; yopilish: string }[] = [];
    for (let k = 1; k <= 7; k++) {
      if (fd.get(`ochiq_${k}`) !== "on") continue;
      const o = String(fd.get(`ochilish_${k}`) || "");
      const y = String(fd.get(`yopilish_${k}`) || "");
      if (!isVaqt(o) || !isVaqt(y)) throw new AmalXatosi("Vaqtni SS:DD ko'rinishida kiriting");
      if (vaqtDaqiqa(y) - vaqtDaqiqa(o) < 60) throw new AmalXatosi("Yopilish vaqti ochilishdan kamida 1 soat keyin bo'lsin");
      qatorlar.push({ haftaKuni: k, ochilish: o, yopilish: y });
    }
    if (!qatorlar.length) throw new AmalXatosi("Kamida bitta ish kuni bo'lishi kerak");
    await db.$transaction([
      db.ishVaqti.deleteMany({ where: { joyId } }),
      db.ishVaqti.createMany({ data: qatorlar.map((q) => ({ ...q, joyId })) }),
    ]);
  });
}

export async function qadamniSaqla(joyId: string, qadam: number) {
  return bajar(async () => {
    await joyEgasiTalab(joyId);
    if (![15, 20, 30, 45, 60].includes(qadam)) throw new AmalXatosi("Noto'g'ri qadam");
    await db.joy.update({ where: { id: joyId }, data: { qadamDaqiqa: qadam } });
  });
}

export async function ajratilganVaqtQosh(joyId: string, vaqt: string, sigim: number) {
  return bajar(async () => {
    await joyEgasiTalab(joyId);
    if (!isVaqt(vaqt)) throw new AmalXatosi("Vaqtni tanlang");
    if (!Number.isInteger(sigim) || sigim < 1 || sigim > 20) throw new AmalXatosi("Sig'im 1 dan 20 gacha bo'lsin");
    const bor = await db.ajratilganVaqt.findUnique({ where: { joyId_vaqt: { joyId, vaqt } } });
    if (bor) await db.ajratilganVaqt.update({ where: { id: bor.id }, data: { sigim } });
    else await db.ajratilganVaqt.create({ data: { joyId, vaqt, sigim } });
  });
}

export async function ajratilganVaqtniOchir(id: string) {
  return bajar(async () => {
    const v = await db.ajratilganVaqt.findUnique({ where: { id } });
    if (!v) return;
    await joyEgasiTalab(v.joyId);
    await db.ajratilganVaqt.delete({ where: { id } });
  });
}

export async function resursQosh(joyId: string, nom: string, tur: string) {
  return bajar(async () => {
    await joyEgasiTalab(joyId);
    const n = nom.trim().slice(0, 40);
    if (!n) throw new AmalXatosi("Nomini yozing, masalan «4-boks»");
    if (!RESURS_TURLARI.includes(tur as never)) throw new AmalXatosi("Turini tanlang");
    await db.resurs.create({ data: { joyId, nom: n, tur } });
  });
}

export async function resursFaolligi(id: string, faol: boolean) {
  return bajar(async () => {
    const r = await db.resurs.findUnique({ where: { id } });
    if (!r) return;
    await joyEgasiTalab(r.joyId);
    await db.resurs.update({ where: { id }, data: { faol } });
  });
}

export async function resursniOchir(id: string) {
  return bajar(async () => {
    const r = await db.resurs.findUnique({ where: { id }, include: { _count: { select: { bronlar: true } } } });
    if (!r) return;
    await joyEgasiTalab(r.joyId);
    if (r._count.bronlar > 0) {
      // Tarix saqlanishi uchun o'chirmaymiz, faqat nofaol qilamiz
      await db.resurs.update({ where: { id }, data: { faol: false } });
    } else {
      await db.resurs.delete({ where: { id } });
    }
  });
}

// ---------- Sharhlar ----------

export async function sharhgaJavob(sharhId: string, matn: string) {
  return bajar(async () => {
    const s = await db.sharh.findUnique({ where: { id: sharhId } });
    if (!s) throw new AmalXatosi("Sharh topilmadi");
    await joyEgasiTalab(s.joyId);
    const m = matn.trim().slice(0, 500);
    await db.sharh.update({ where: { id: sharhId }, data: { hamkorJavobi: m || null } });
  });
}
