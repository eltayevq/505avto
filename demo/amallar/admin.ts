import { tugashVaqti } from "@/lib/bron/vaqtlar";
import { slugYasash, telefonNormal } from "@/lib/format";
import { isDaraja, isHolat, isTur, TUMANLAR } from "@/lib/turlar";
import { isSana, isVaqt } from "@/lib/vaqt";
import { navigate } from "../router";
import { bronOchirD, bronSaqlaD, joyOchirD, joySaqlaD, ombor, sharhOchirD, sharhSaqlaD, yangiId } from "../store";
import { adminTalab, AmalXatosi, bajar, bronTop, holatniOzgartir, xatoMatni, type FormHolat } from "./umumiy";

const m = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function joySaqla(_: FormHolat, fd: FormData): Promise<FormHolat> {
  try {
    adminTalab();
    const id = m(fd, "id");
    const nom = m(fd, "nom"), tur = m(fd, "tur"), tuman = m(fd, "tuman"), manzil = m(fd, "manzil");
    const telefon = telefonNormal(m(fd, "telefon"));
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
    if (Object.keys(mx).length) return { maydonXatolari: mx };
    if (ombor().joylar.some((j) => j.slug === slug && j.id !== id)) return { maydonXatolari: { slug: "Bu havola boshqa joyda ishlatilgan" } };
    const asos = {
      nom, slug, tur, tuman, manzil, moljal: m(fd, "moljal") || null, telefon: telefon!, tavsif: m(fd, "tavsif"),
      bronDarajasi: daraja, tekshirilgan: fd.get("tekshirilgan") === "on", faol: fd.get("faol") === "on", yangilangan: new Date(),
    };
    const eski = ombor().joylar.find((j) => j.id === id);
    if (eski) {
      await joySaqlaD({ ...eski, ...asos });
      return { ok: true };
    }
    const yangi = {
      ...asos, id: yangiId("j"), qadamDaqiqa: 30, yaratilgan: new Date(),
      xizmatlar: [], ajratilganVaqtlar: [], resurslar: [],
      ishVaqtlari: [1, 2, 3, 4, 5, 6].map((k) => ({ haftaKuni: k, ochilish: "09:00", yopilish: "19:00" })),
    };
    await joySaqlaD(yangi);
    navigate(`/admin/joylar/${yangi.id}?tab=xizmatlar&yangi=1`);
    return {};
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
}

export async function joyBelgisi(id: string, maydon: "faol" | "tekshirilgan", qiymat: boolean) {
  return bajar(async () => {
    adminTalab();
    const j = ombor().joylar.find((x) => x.id === id);
    if (j) await joySaqlaD({ ...j, [maydon]: qiymat });
  });
}

export async function joyniOchir(id: string): Promise<FormHolat> {
  const r = await bajar(async () => {
    adminTalab();
    const n = ombor().bronlar.filter((b) => b.joyId === id).length;
    if (n > 0) throw new AmalXatosi(`Bu joyda ${n} ta bron bor. Tarix saqlanishi uchun o'chirish o'rniga «Nofaol» qiling.`);
    await joyOchirD(id);
  });
  if (r.ok) navigate("/admin/joylar");
  return r;
}

export async function xizmatSaqla(joyId: string, _: FormHolat, fd: FormData): Promise<FormHolat> {
  return bajar(async () => {
    adminTalab();
    const j = ombor().joylar.find((x) => x.id === joyId);
    if (!j) throw new AmalXatosi("Joy topilmadi");
    const id = m(fd, "id");
    const nom = m(fd, "nom");
    const narxDan = Number(m(fd, "narxDan").replace(/\s/g, ""));
    const gx = m(fd, "narxGacha").replace(/\s/g, "");
    const narxGacha = gx ? Number(gx) : null;
    const davomiylik = Number(m(fd, "davomiylik"));
    if (nom.length < 2) throw new AmalXatosi("Xizmat nomini kiriting");
    if (!Number.isFinite(narxDan) || narxDan < 0) throw new AmalXatosi("Narxni to'g'ri kiriting");
    if (narxGacha != null && (!Number.isFinite(narxGacha) || narxGacha < narxDan)) throw new AmalXatosi("«Gacha» narx «dan» narxidan kichik bo'lmasin");
    if (!Number.isInteger(davomiylik) || davomiylik < 10 || davomiylik > 2880) throw new AmalXatosi("Davomiylik 10 daqiqadan 48 soatgacha");
    const xizmatlar = id
      ? j.xizmatlar.map((x) => (x.id === id ? { ...x, nom, narxDan, narxGacha, davomiylik } : x))
      : [...j.xizmatlar, { id: yangiId("x"), joyId, nom, narxDan, narxGacha, davomiylik, faol: true, tartib: Math.max(-1, ...j.xizmatlar.map((x) => x.tartib)) + 1 }];
    await joySaqlaD({ ...j, xizmatlar });
  });
}

export async function xizmatniOchir(id: string): Promise<FormHolat> {
  try {
    adminTalab();
    const j = ombor().joylar.find((x) => x.xizmatlar.some((y) => y.id === id));
    if (!j) return { ok: true };
    const n = ombor().bronlar.filter((b) => b.xizmatId === id).length;
    if (n > 0) {
      await joySaqlaD({ ...j, xizmatlar: j.xizmatlar.map((x) => (x.id === id ? { ...x, faol: false } : x)) });
      return { ok: true, xato: `Bu xizmatda ${n} ta bron bor, shuning uchun o'chirilmadi — nofaol qilindi.` };
    }
    await joySaqlaD({ ...j, xizmatlar: j.xizmatlar.filter((x) => x.id !== id) });
    return { ok: true };
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
}

export async function bronniTahrirla(_: FormHolat, fd: FormData): Promise<FormHolat> {
  return bajar(async () => {
    adminTalab();
    const b = bronTop(m(fd, "id"));
    const sana = m(fd, "sana"), vaqt = m(fd, "vaqt");
    const tel = telefonNormal(m(fd, "mijozTelefon"));
    if (!isSana(sana) || !isVaqt(vaqt)) throw new AmalXatosi("Sana yoki vaqt noto'g'ri");
    if (!tel) throw new AmalXatosi("Telefon noto'g'ri");
    if (m(fd, "mijozIsm").length < 2) throw new AmalXatosi("Mijoz ismini kiriting");
    const joy = ombor().joylar.find((j) => j.id === b.joyId);
    const xizmat = joy?.xizmatlar.find((x) => x.id === b.xizmatId);
    const ozgardi = sana !== b.sana || vaqt !== b.vaqt;
    const hozir = new Date();
    await bronSaqlaD({
      ...b, sana, vaqt,
      tugashVaqti: joy && xizmat ? tugashVaqti(joy, sana, vaqt, xizmat.davomiylik) : b.tugashVaqti,
      mijozIsm: m(fd, "mijozIsm"), mijozTelefon: tel, mashina: m(fd, "mashina"),
      davlatRaqami: m(fd, "davlatRaqami") || null, izoh: m(fd, "izoh") || null, yangilangan: hozir,
      tarix: [...b.tarix, { id: yangiId("t"), holat: b.holat, kim: "ADMIN", vaqt: hozir,
        izoh: ozgardi ? `Admin vaqtni o'zgartirdi: ${b.sana} ${b.vaqt} → ${sana} ${vaqt}` : "Admin bron ma'lumotlarini tahrirladi" }],
    });
  });
}

export async function bronHolatiniOrnat(bronId: string, holat: string, izoh: string) {
  return bajar(async () => {
    adminTalab();
    if (!isHolat(holat)) throw new AmalXatosi("Holatni tanlang");
    await holatniOzgartir({ bronId, yangi: holat, kim: "ADMIN", izoh: izoh.trim() || "Admin holatni o'zgartirdi" });
  });
}

export async function bronniOchir(id: string): Promise<FormHolat> {
  const r = await bajar(async () => {
    adminTalab();
    await bronOchirD(id);
  });
  if (r.ok) navigate("/admin/bronlar");
  return r;
}

export async function sharhKorinishi(id: string, korinadi: boolean) {
  return bajar(async () => {
    adminTalab();
    const s = ombor().sharhlar.find((x) => x.id === id);
    if (s) await sharhSaqlaD({ ...s, korinadi });
  });
}

export async function sharhniOchir(id: string) {
  return bajar(async () => {
    adminTalab();
    await sharhOchirD(id);
  });
}
