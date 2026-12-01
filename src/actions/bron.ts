"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { SOROV_JAVOB_DAQIQA } from "@/config/brand";
import { bronKodi } from "@/lib/bron/kod";
import { tugashVaqti } from "@/lib/bron/vaqtlar";
import { AmalXatosi, boshVaqtlarniHisobla, holatniOzgartir, xatoMatni } from "@/lib/sorovlar/bronlar";
import { joriyFoydalanuvchi, MIJOZ_TEL_COOKIE } from "@/lib/testRejim";
import { davlatRaqamiNormal, telefonNormal } from "@/lib/format";
import { profilOl, profilYangila } from "@/lib/sorovlar/profil";
import { isSana, isVaqt, toshkentHozir } from "@/lib/vaqt";
import type { Daraja } from "@/lib/turlar";

export interface FormHolat {
  xato?: string;
  maydonXatolari?: Record<string, string>;
  ok?: boolean;
}

const matn = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Mijoz bron yaratadi */
export async function bronYarat(_: FormHolat, fd: FormData): Promise<FormHolat> {
  const f = await joriyFoydalanuvchi();
  if (f.rol !== "MIJOZ") return { xato: "Bron qilish uchun test rejimida «Mijoz» rolini tanlang." };

  const joyId = matn(fd, "joyId");
  const xizmatId = matn(fd, "xizmatId");
  const sana = matn(fd, "sana");
  const vaqt = matn(fd, "vaqt");
  const ism = matn(fd, "ism");
  const telefon = telefonNormal(matn(fd, "telefon"));
  const mashina = matn(fd, "mashina");
  const davlatRaqami = davlatRaqamiNormal(matn(fd, "davlatRaqami"));
  const izoh = matn(fd, "izoh") || null;

  const mx: Record<string, string> = {};
  if (ism.length < 2) mx.ism = "Ismingizni kiriting";
  if (!telefon) mx.telefon = "Telefon raqami noto'g'ri";
  if (mashina.length < 2) mx.mashina = "Mashina modelini kiriting";
  if (!davlatRaqami) mx.davlatRaqami = "Davlat raqamini to'liq kiriting, masalan: 01 A 123 BC yoki 01 H 123456";
  if (izoh && izoh.length > 300) mx.izoh = "Izoh 300 belgidan oshmasin";
  if (!isSana(sana) || !isVaqt(vaqt)) return { xato: "Sana va vaqtni tanlang" };
  if (Object.keys(mx).length) return { maydonXatolari: mx };

  let kod = "";
  try {
    kod = await db.$transaction(async (tx) => {
      const joy = await tx.joy.findUnique({ where: { id: joyId }, include: { ishVaqtlari: true, xizmatlar: true } });
      if (!joy || !joy.faol) throw new AmalXatosi("Bu joy hozir bron qabul qilmaydi");
      const xizmat = joy.xizmatlar.find((x) => x.id === xizmatId && x.faol);
      if (!xizmat) throw new AmalXatosi("Xizmat topilmadi");

      const variantlar = await boshVaqtlarniHisobla(joyId, xizmatId, sana, tx);
      const v = variantlar.find((x) => x.vaqt === vaqt);
      if (!v) throw new AmalXatosi("Bu vaqtni tanlab bo'lmaydi. Boshqa vaqtni tanlang.");
      if (!v.bosh) throw new AmalXatosi("Afsuski, bu vaqt hozirgina band bo'ldi. Boshqa vaqtni tanlang.");

      const darhol = (joy.bronDarajasi as Daraja) !== "SOROV";
      let yangiKod = bronKodi();
      while (await tx.bron.findUnique({ where: { kod: yangiKod } })) yangiKod = bronKodi();

      await tx.bron.create({
        data: {
          kod: yangiKod,
          joyId,
          xizmatId,
          resursId: v.resursId,
          sana,
          vaqt,
          tugashVaqti: tugashVaqti(joy, sana, vaqt, xizmat.davomiylik),
          mijozIsm: ism,
          mijozTelefon: telefon!,
          mashina,
          davlatRaqami,
          izoh,
          holat: darhol ? "TASDIQLANDI" : "KUTILMOQDA",
          darhol,
          javobMuddati: darhol ? null : new Date(Date.now() + SOROV_JAVOB_DAQIQA * 60_000),
          tarix: {
            create: darhol
              ? { holat: "TASDIQLANDI", kim: "TIZIM", izoh: "Bo'sh vaqt band qilindi, darhol tasdiqlandi" }
              : { holat: "KUTILMOQDA", kim: "MIJOZ", izoh: "Bron so'rovi yuborildi" },
          },
        },
      });
      return yangiKod;
    });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }

  (await cookies()).set(MIJOZ_TEL_COOKIE, telefon!, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  // Keyingi bron bir bosishda bo'lishi uchun ism va mashina profilga yoziladi
  try {
    const p = await profilOl(telefon!);
    const bor = p.mashinalar.some((m) => m.model.toLowerCase() === mashina.toLowerCase());
    await profilYangila(telefon!, {
      ism: p.ism || ism,
      mashinalar: bor
        ? p.mashinalar.map((m) => (m.model.toLowerCase() === mashina.toLowerCase() && !m.raqam ? { ...m, raqam: davlatRaqami } : m))
        : [{ id: Math.random().toString(36).slice(2, 10), model: mashina, raqam: davlatRaqami }, ...p.mashinalar].slice(0, 5),
    });
  } catch (e) {
    console.error("Profilni yangilab bo'lmadi", e);
  }
  revalidatePath("/", "layout");
  redirect(`/bron/${kod}?yangi=1`);
}

async function mijozBroni(kod: string) {
  const f = await joriyFoydalanuvchi();
  if (f.rol !== "MIJOZ") throw new AmalXatosi("Bu amal uchun «Mijoz» rolini tanlang");
  const bron = await db.bron.findUnique({ where: { kod }, include: { joy: { include: { ishVaqtlari: true } }, xizmat: true } });
  if (!bron) throw new AmalXatosi("Bron topilmadi");
  return bron;
}

/** Hamkor taklif qilgan boshqa vaqtga mijoz rozi bo'ladi */
export async function taklifniQabulQil(kod: string): Promise<FormHolat> {
  try {
    const bron = await mijozBroni(kod);
    if (bron.holat !== "VAQT_TAKLIF_QILINDI" || !bron.taklifSana || !bron.taklifVaqt) {
      throw new AmalXatosi("Taklif topilmadi");
    }
    const hozir = toshkentHozir();
    if (bron.taklifSana + bron.taklifVaqt < hozir.sana + hozir.vaqt) {
      throw new AmalXatosi("Taklif qilingan vaqt o'tib ketgan. Yangi bron qiling.");
    }
    await holatniOzgartir({
      bronId: bron.id,
      yangi: "TASDIQLANDI",
      kim: "MIJOZ",
      izoh: `Mijoz taklif qilingan vaqtni qabul qildi: ${bron.taklifSana} ${bron.taklifVaqt}`,
      qoshimcha: {
        sana: bron.taklifSana,
        vaqt: bron.taklifVaqt,
        tugashVaqti: tugashVaqti(bron.joy, bron.taklifSana, bron.taklifVaqt, bron.xizmat.davomiylik),
        taklifSana: null,
        taklifVaqt: null,
      },
    });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  revalidatePath(`/bron/${kod}`);
  return { ok: true };
}

export async function taklifniRadEt(kod: string): Promise<FormHolat> {
  try {
    const bron = await mijozBroni(kod);
    await holatniOzgartir({
      bronId: bron.id,
      yangi: "BEKOR_QILINDI",
      kim: "MIJOZ",
      izoh: "Mijoz taklif qilingan vaqtni rad etdi",
    });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  revalidatePath(`/bron/${kod}`);
  return { ok: true };
}

export async function bronniBekorQil(kod: string, sabab: string): Promise<FormHolat> {
  try {
    const bron = await mijozBroni(kod);
    await holatniOzgartir({
      bronId: bron.id,
      yangi: "BEKOR_QILINDI",
      kim: "MIJOZ",
      izoh: sabab.trim().slice(0, 200) || "Mijoz bronni bekor qildi",
    });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  revalidatePath(`/bron/${kod}`);
  return { ok: true };
}

export async function sharhQoldir(_: FormHolat, fd: FormData): Promise<FormHolat> {
  const kod = matn(fd, "kod");
  const baho = Number(fd.get("baho"));
  const sharhMatni = matn(fd, "matn");
  if (!Number.isInteger(baho) || baho < 1 || baho > 5) return { xato: "Bahoni tanlang (1–5 yulduz)" };
  if (sharhMatni.length < 5) return { maydonXatolari: { matn: "Kamida bir-ikki so'z yozing" } };
  if (sharhMatni.length > 1000) return { maydonXatolari: { matn: "Sharh 1000 belgidan oshmasin" } };
  try {
    const bron = await mijozBroni(kod);
    if (bron.holat !== "YAKUNLANDI") throw new AmalXatosi("Sharhni xizmat yakunlangandan keyin qoldirish mumkin");
    const bor = await db.sharh.findUnique({ where: { bronId: bron.id } });
    if (bor) throw new AmalXatosi("Bu bron uchun sharh allaqachon qoldirilgan");
    const [ism, fam] = bron.mijozIsm.split(" ");
    await db.sharh.create({
      data: {
        bronId: bron.id,
        joyId: bron.joyId,
        baho,
        matn: sharhMatni,
        mijozIsm: fam ? `${ism} ${fam[0]}.` : ism,
      },
    });
    revalidatePath(`/joylar/${bron.joy.slug}`);
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  revalidatePath(`/bron/${kod}`);
  return { ok: true };
}
