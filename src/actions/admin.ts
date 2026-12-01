"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { adminTalab } from "@/lib/auth";
import { AmalXatosi, holatniOzgartir, xatoMatni } from "@/lib/sorovlar/bronlar";
import { tugashVaqti } from "@/lib/bron/vaqtlar";
import { slugYasash, telefonNormal } from "@/lib/format";
import { isDaraja, isHolat, isTur, TUMANLAR } from "@/lib/turlar";
import { isSana, isVaqt } from "@/lib/vaqt";
import type { FormHolat } from "./bron";

const m = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

function hammasiniYangila() {
  revalidatePath("/", "layout");
}

// ---------------- Joylar ----------------

export async function joySaqla(_: FormHolat, fd: FormData): Promise<FormHolat> {
  let yangiId = "";
  try {
    await adminTalab();
    const id = m(fd, "id");
    const nom = m(fd, "nom");
    const tur = m(fd, "tur");
    const tuman = m(fd, "tuman");
    const manzil = m(fd, "manzil");
    const telefon = telefonNormal(m(fd, "telefon"));
    const tavsif = m(fd, "tavsif");
    const daraja = m(fd, "bronDarajasi");
    const slug = slugYasash(m(fd, "slug") || nom);

    const mx: Record<string, string> = {};
    if (nom.length < 2) mx.nom = "Nomini kiriting";
    if (!isTur(tur)) mx.tur = "Turini tanlang";
    if (!TUMANLAR.includes(tuman as never)) mx.tuman = "Tumanni tanlang";
    if (manzil.length < 3) mx.manzil = "Manzilni kiriting";
    if (!telefon) mx.telefon = "Telefon noto'g'ri";
    if (!isDaraja(daraja)) mx.bronDarajasi = "Bron darajasini tanlang";
    if (!slug) mx.slug = "Havola (slug) bo'sh bo'lmasin";
    const hamkorKirish = m(fd, "hamkorTelefonlar").split(/[,;\n]/).map((t) => t.trim()).filter(Boolean);
    const hamkorTelefonlar = [...new Set(hamkorKirish.map((t) => telefonNormal(t)).filter((t): t is string => !!t))];
    const notogri = hamkorKirish.filter((t) => !telefonNormal(t));
    if (notogri.length) mx.hamkorTelefonlar = `Noto'g'ri raqam: ${notogri[0]}. Masalan: +998 90 123 45 67`;
    if (hamkorTelefonlar.length > 10) mx.hamkorTelefonlar = "Ko'pi bilan 10 ta raqam";
    if (Object.keys(mx).length) return { maydonXatolari: mx };

    const band = await db.joy.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
    if (band) return { maydonXatolari: { slug: "Bu havola boshqa joyda ishlatilgan" } };

    const data = {
      nom,
      slug,
      tur,
      tuman,
      manzil,
      moljal: m(fd, "moljal") || null,
      telefon: telefon!,
      tavsif,
      bronDarajasi: daraja,
      tekshirilgan: fd.get("tekshirilgan") === "on",
      faol: fd.get("faol") === "on",
    };
    if (id) {
      await db.$transaction([
        db.joy.update({ where: { id }, data }),
        db.joyHamkor.deleteMany({ where: { joyId: id, telefon: { notIn: hamkorTelefonlar } } }),
        db.joyHamkor.createMany({ data: hamkorTelefonlar.map((telefon) => ({ joyId: id, telefon })), skipDuplicates: true }),
      ]);
    } else {
      const joy = await db.joy.create({
        data: {
          ...data,
          // Yangi joy darhol ishlashi uchun standart jadval: Du–Sh 09:00–19:00
          ishVaqtlari: { create: [1, 2, 3, 4, 5, 6].map((k) => ({ haftaKuni: k, ochilish: "09:00", yopilish: "19:00" })) },
          hamkorlar: { create: hamkorTelefonlar.map((telefon) => ({ telefon })) },
        },
      });
      yangiId = joy.id;
      // Hamkor arizasi asosida yaratilgan bo'lsa, arizani yopamiz
      const arizaId = m(fd, "arizaId");
      if (arizaId) await db.hamkorAriza.updateMany({ where: { id: arizaId }, data: { holat: "QOSHILDI", joyId: joy.id } });
    }
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  hammasiniYangila();
  if (yangiId) redirect(`/admin/joylar/${yangiId}?tab=xizmatlar&yangi=1`);
  return { ok: true };
}

export async function joyBelgisi(id: string, maydon: "faol" | "tekshirilgan", qiymat: boolean): Promise<FormHolat> {
  try {
    await adminTalab();
    await db.joy.update({ where: { id }, data: { [maydon]: qiymat } });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  hammasiniYangila();
  return { ok: true };
}

export async function joyniOchir(id: string): Promise<FormHolat> {
  try {
    await adminTalab();
    const n = await db.bron.count({ where: { joyId: id } });
    if (n > 0) throw new AmalXatosi(`Bu joyda ${n} ta bron bor. Tarix saqlanishi uchun o'chirish o'rniga «Nofaol» qiling.`);
    await db.joy.delete({ where: { id } });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  hammasiniYangila();
  redirect("/admin/joylar");
}

// ---------------- Xizmatlar ----------------

export async function xizmatSaqla(joyId: string, _: FormHolat, fd: FormData): Promise<FormHolat> {
  try {
    await adminTalab();
    const id = m(fd, "id");
    const nom = m(fd, "nom");
    const narxDan = Number(m(fd, "narxDan").replace(/\s/g, ""));
    const gachaXom = m(fd, "narxGacha").replace(/\s/g, "");
    const narxGacha = gachaXom ? Number(gachaXom) : null;
    const davomiylik = Number(m(fd, "davomiylik"));
    if (nom.length < 2) throw new AmalXatosi("Xizmat nomini kiriting");
    if (!Number.isFinite(narxDan) || narxDan < 0) throw new AmalXatosi("Narxni to'g'ri kiriting");
    if (narxGacha != null && (!Number.isFinite(narxGacha) || narxGacha < narxDan)) throw new AmalXatosi("«Gacha» narx «dan» narxidan kichik bo'lmasin");
    if (!Number.isInteger(davomiylik) || davomiylik < 10 || davomiylik > 2880) throw new AmalXatosi("Davomiylik 10 daqiqadan 48 soatgacha");
    const data = { nom, narxDan, narxGacha, davomiylik, faol: fd.get("faol") !== "off" };
    if (id) await db.xizmat.update({ where: { id }, data });
    else {
      const oxirgi = await db.xizmat.findFirst({ where: { joyId }, orderBy: { tartib: "desc" } });
      await db.xizmat.create({ data: { ...data, joyId, tartib: (oxirgi?.tartib ?? -1) + 1 } });
    }
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  hammasiniYangila();
  return { ok: true };
}

export async function xizmatniOchir(id: string): Promise<FormHolat> {
  try {
    await adminTalab();
    const n = await db.bron.count({ where: { xizmatId: id } });
    if (n > 0) {
      await db.xizmat.update({ where: { id }, data: { faol: false } });
      hammasiniYangila();
      return { ok: true, xato: `Bu xizmatda ${n} ta bron bor, shuning uchun o'chirilmadi — nofaol qilindi.` };
    }
    await db.xizmat.delete({ where: { id } });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  hammasiniYangila();
  return { ok: true };
}

// ---------------- Bronlar ----------------

export async function bronniTahrirla(_: FormHolat, fd: FormData): Promise<FormHolat> {
  try {
    await adminTalab();
    const id = m(fd, "id");
    const bron = await db.bron.findUnique({ where: { id }, include: { joy: { include: { ishVaqtlari: true } }, xizmat: true } });
    if (!bron) throw new AmalXatosi("Bron topilmadi");
    const sana = m(fd, "sana");
    const vaqt = m(fd, "vaqt");
    const tel = telefonNormal(m(fd, "mijozTelefon"));
    if (!isSana(sana) || !isVaqt(vaqt)) throw new AmalXatosi("Sana yoki vaqt noto'g'ri");
    if (!tel) throw new AmalXatosi("Telefon noto'g'ri");
    if (m(fd, "mijozIsm").length < 2) throw new AmalXatosi("Mijoz ismini kiriting");
    const ozgardi = sana !== bron.sana || vaqt !== bron.vaqt;
    await db.$transaction([
      db.bron.update({
        where: { id },
        data: {
          sana,
          vaqt,
          tugashVaqti: tugashVaqti(bron.joy, sana, vaqt, bron.xizmat.davomiylik),
          mijozIsm: m(fd, "mijozIsm"),
          mijozTelefon: tel,
          mashina: m(fd, "mashina"),
          davlatRaqami: m(fd, "davlatRaqami") || null,
          izoh: m(fd, "izoh") || null,
        },
      }),
      db.bronTarixi.create({
        data: {
          bronId: id,
          holat: bron.holat,
          kim: "ADMIN",
          izoh: ozgardi ? `Admin vaqtni o'zgartirdi: ${bron.sana} ${bron.vaqt} → ${sana} ${vaqt}` : "Admin bron ma'lumotlarini tahrirladi",
        },
      }),
    ]);
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  hammasiniYangila();
  return { ok: true };
}

export async function bronHolatiniOrnat(bronId: string, holat: string, izoh: string): Promise<FormHolat> {
  try {
    await adminTalab();
    if (!isHolat(holat)) throw new AmalXatosi("Holatni tanlang");
    await holatniOzgartir({ bronId, yangi: holat, kim: "ADMIN", izoh: izoh.trim() || "Admin holatni o'zgartirdi" });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  hammasiniYangila();
  return { ok: true };
}

export async function bronniOchir(id: string): Promise<FormHolat> {
  try {
    await adminTalab();
    await db.bron.delete({ where: { id } });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  hammasiniYangila();
  redirect("/admin/bronlar");
}

// ---------------- Sharhlar ----------------

export async function sharhKorinishi(id: string, korinadi: boolean): Promise<FormHolat> {
  try {
    await adminTalab();
    await db.sharh.update({ where: { id }, data: { korinadi } });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  hammasiniYangila();
  return { ok: true };
}

export async function sharhniOchir(id: string): Promise<FormHolat> {
  try {
    await adminTalab();
    await db.sharh.delete({ where: { id } });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  hammasiniYangila();
  return { ok: true };
}
