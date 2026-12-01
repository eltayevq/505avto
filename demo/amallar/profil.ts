import { joriy as joriyF } from "../foydalanuvchi";
import { profilOl } from "../sorovlar";
import { profilSaqlaD } from "../store";
import type { ProfilT } from "@/lib/profil";
import { kartaTogrimi, kartaTuri, muddatTogrimi, type BildirishnomaT, type ObunaT } from "@/lib/profil";
import type { FormHolat } from "./umumiy";
import { davlatRaqamiNormal } from "@/lib/format";

async function profilYangila(tel: string, o: Partial<Omit<ProfilT, "telefon" | "saqlangan">>) {
  const { saqlangan: _, ...joriy } = profilOl(tel);
  void _;
  await profilSaqlaD({ ...joriy, ...o, telefon: tel });
}

async function mijoz() {
  const f = joriyF();
  if (f.rol !== "MIJOZ") throw new Error("Profil faqat «Mijoz» rolida o'zgartiriladi");
  if (!f.mijozTelefon) throw new Error("Avval telefon raqamingizni kiriting");
  return f.mijozTelefon;
}

async function bajar(fn: (tel: string) => Promise<void>): Promise<FormHolat> {
  try {
    await fn(await mijoz());
  } catch (e) {
    return { xato: e instanceof Error ? e.message : "Saqlab bo'lmadi" };
  }
  return { ok: true };
}

const yangiId = () => Math.random().toString(36).slice(2, 10);

export async function ismniSaqla(ism: string) {
  return bajar(async (tel) => {
    const i = ism.trim().slice(0, 60);
    if (i.length < 2) throw new Error("Ismni kiriting");
    await profilYangila(tel, { ism: i });
  });
}

export async function mashinaQosh(model: string, raqam: string) {
  return bajar(async (tel) => {
    const m = model.trim().slice(0, 60);
    if (m.length < 2) throw new Error("Mashina modelini kiriting");
    const r = davlatRaqamiNormal(raqam);
    if (!r) throw new Error("Davlat raqamini to'liq kiriting, masalan: 01 A 123 BC yoki 01 H 123456");
    const p = profilOl(tel);
    if (p.mashinalar.length >= 5) throw new Error("Ko'pi bilan 5 ta mashina");
    await profilYangila(tel, { mashinalar: [...p.mashinalar, { id: yangiId(), model: m, raqam: r }] });
  });
}

export async function mashinaniOchir(id: string) {
  return bajar(async (tel) => {
    const p = profilOl(tel);
    await profilYangila(tel, { mashinalar: p.mashinalar.filter((x) => x.id !== id) });
  });
}

/** Test rejimi: to'liq raqam saqlanmaydi, faqat turi, oxirgi 4 raqam va muddat */
export async function kartaQosh(raqam: string, muddat: string) {
  return bajar(async (tel) => {
    const r = raqam.replace(/\D/g, "");
    if (!kartaTogrimi(r)) throw new Error("Karta raqami noto'g'ri (16 ta raqam)");
    if (!muddatTogrimi(muddat.trim())) throw new Error("Amal qilish muddati noto'g'ri yoki o'tib ketgan (OO/YY)");
    const p = profilOl(tel);
    if (p.kartalar.length >= 3) throw new Error("Ko'pi bilan 3 ta karta");
    if (p.kartalar.some((k) => k.oxirgi4 === r.slice(-4) && k.turi === kartaTuri(r))) throw new Error("Bu karta allaqachon ulangan");
    await profilYangila(tel, {
      kartalar: [...p.kartalar, { id: yangiId(), turi: kartaTuri(r), oxirgi4: r.slice(-4), muddat: muddat.trim(), asosiy: p.kartalar.length === 0 }],
    });
  });
}

export async function kartaniOchir(id: string) {
  return bajar(async (tel) => {
    const p = profilOl(tel);
    const qolgan = p.kartalar.filter((k) => k.id !== id);
    if (qolgan.length && !qolgan.some((k) => k.asosiy)) qolgan[0] = { ...qolgan[0], asosiy: true };
    await profilYangila(tel, { kartalar: qolgan });
  });
}

export async function kartaniAsosiy(id: string) {
  return bajar(async (tel) => {
    const p = profilOl(tel);
    await profilYangila(tel, { kartalar: p.kartalar.map((k) => ({ ...k, asosiy: k.id === id })) });
  });
}

export async function obunaniOzgartir(obuna: ObunaT) {
  return bajar(async (tel) => {
    const p = profilOl(tel);
    if (obuna === "PLUS" && !p.kartalar.length) throw new Error("Plus obunasi uchun avval karta ulang");
    const tugash = obuna === "PLUS" ? new Date(Date.now() + 30 * 86400_000).toISOString() : null;
    await profilYangila(tel, { obuna, obunaTugash: tugash });
  });
}

export async function bildirishnomaSaqla(b: BildirishnomaT) {
  return bajar(async (tel) => {
    await profilYangila(tel, { bildirishnomalar: { sms: !!b.sms, telegram: !!b.telegram, eslatma: !!b.eslatma } });
  });
}
