import { SOROV_JAVOB_DAQIQA } from "@/config/brand";
import { bronKodi } from "@/lib/bron/kod";
import { tugashVaqti } from "@/lib/bron/vaqtlar";
import { davlatRaqamiNormal, telefonNormal } from "@/lib/format";
import { isSana, isVaqt, toshkentHozir } from "@/lib/vaqt";
import { joriy, ornat } from "../foydalanuvchi";
import { navigate } from "../router";
import { boshVaqtlarniHisobla, joyTop, profilOl } from "../sorovlar";
import { bronSaqlaD, ombor, profilSaqlaD, sharhSaqlaD, yangiId } from "../store";
import { AmalXatosi, bajar, holatniOzgartir, xatoMatni, type FormHolat } from "./umumiy";

export type { FormHolat };

const m = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function bronYarat(_: FormHolat, fd: FormData): Promise<FormHolat> {
  if (joriy().rol !== "MIJOZ") return { xato: "Bron qilish uchun test rejimida «Mijoz» rolini tanlang." };
  const joyId = m(fd, "joyId"), xizmatId = m(fd, "xizmatId"), sana = m(fd, "sana"), vaqt = m(fd, "vaqt");
  const ism = m(fd, "ism"), telefon = telefonNormal(m(fd, "telefon")), mashina = m(fd, "mashina");
  const davlatRaqami = davlatRaqamiNormal(m(fd, "davlatRaqami"));
  const izoh = m(fd, "izoh") || null;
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
    const joy = joyTop(joyId);
    if (!joy || !joy.faol) throw new AmalXatosi("Bu joy hozir bron qabul qilmaydi");
    const xizmat = joy.xizmatlar.find((x) => x.id === xizmatId && x.faol);
    if (!xizmat) throw new AmalXatosi("Xizmat topilmadi");
    const v = boshVaqtlarniHisobla(joyId, xizmatId, sana).find((x) => x.vaqt === vaqt);
    if (!v) throw new AmalXatosi("Bu vaqtni tanlab bo'lmaydi. Boshqa vaqtni tanlang.");
    if (!v.bosh) throw new AmalXatosi("Afsuski, bu vaqt hozirgina band bo'ldi. Boshqa vaqtni tanlang.");
    const darhol = joy.bronDarajasi !== "SOROV";
    kod = bronKodi();
    while (ombor().bronlar.some((b) => b.kod === kod)) kod = bronKodi();
    const hozir = new Date();
    await bronSaqlaD({
      id: yangiId("b"),
      kod, joyId, xizmatId, resursId: v.resursId, sana, vaqt,
      tugashVaqti: tugashVaqti(joy, sana, vaqt, xizmat.davomiylik),
      mijozIsm: ism, mijozTelefon: telefon!, mashina, davlatRaqami, izoh,
      holat: darhol ? "TASDIQLANDI" : "KUTILMOQDA", darhol,
      taklifSana: null, taklifVaqt: null, hamkorIzohi: null,
      javobMuddati: darhol ? null : new Date(+hozir + SOROV_JAVOB_DAQIQA * 60_000),
      javobBerilgan: null, yaratilgan: hozir, yangilangan: hozir,
      tarix: [
        darhol
          ? { id: yangiId("t"), holat: "TASDIQLANDI", kim: "TIZIM", izoh: "Bo'sh vaqt band qilindi, darhol tasdiqlandi", vaqt: hozir }
          : { id: yangiId("t"), holat: "KUTILMOQDA", kim: "MIJOZ", izoh: "Bron so'rovi yuborildi", vaqt: hozir },
      ],
    });
  } catch (e) {
    return { xato: xatoMatni(e) };
  }
  ornat({ mijozTelefon: telefon });
  try {
    const { saqlangan: _, ...p } = profilOl(telefon!);
    void _;
    const bor = p.mashinalar.some((m) => m.model.toLowerCase() === mashina.toLowerCase());
    await profilSaqlaD({
      ...p,
      ism: p.ism || ism,
      mashinalar: bor
        ? p.mashinalar.map((m) => (m.model.toLowerCase() === mashina.toLowerCase() && !m.raqam ? { ...m, raqam: davlatRaqami } : m))
        : [{ id: yangiId("m"), model: mashina, raqam: davlatRaqami }, ...p.mashinalar].slice(0, 5),
    });
  } catch {
    /* profil saqlanmasa ham bron yaratilgan */
  }
  navigate(`/bron/${kod}?yangi=1`);
  return {};
}

function mijozBroni(kod: string) {
  if (joriy().rol !== "MIJOZ") throw new AmalXatosi("Bu amal uchun «Mijoz» rolini tanlang");
  const b = ombor().bronlar.find((x) => x.kod === kod);
  if (!b) throw new AmalXatosi("Bron topilmadi");
  return b;
}

export async function taklifniQabulQil(kod: string) {
  return bajar(async () => {
    const b = mijozBroni(kod);
    if (b.holat !== "VAQT_TAKLIF_QILINDI" || !b.taklifSana || !b.taklifVaqt) throw new AmalXatosi("Taklif topilmadi");
    const h = toshkentHozir();
    if (b.taklifSana + b.taklifVaqt < h.sana + h.vaqt) throw new AmalXatosi("Taklif qilingan vaqt o'tib ketgan. Yangi bron qiling.");
    const joy = joyTop(b.joyId)!;
    const xizmat = joy.xizmatlar.find((x) => x.id === b.xizmatId)!;
    await holatniOzgartir({
      bronId: b.id, yangi: "TASDIQLANDI", kim: "MIJOZ",
      izoh: `Mijoz taklif qilingan vaqtni qabul qildi: ${b.taklifSana} ${b.taklifVaqt}`,
      qoshimcha: { sana: b.taklifSana, vaqt: b.taklifVaqt, tugashVaqti: tugashVaqti(joy, b.taklifSana, b.taklifVaqt, xizmat.davomiylik), taklifSana: null, taklifVaqt: null },
    });
  });
}

export async function taklifniRadEt(kod: string) {
  return bajar(async () => {
    const b = mijozBroni(kod);
    await holatniOzgartir({ bronId: b.id, yangi: "BEKOR_QILINDI", kim: "MIJOZ", izoh: "Mijoz taklif qilingan vaqtni rad etdi" });
  });
}

export async function bronniBekorQil(kod: string, sabab: string) {
  return bajar(async () => {
    const b = mijozBroni(kod);
    await holatniOzgartir({ bronId: b.id, yangi: "BEKOR_QILINDI", kim: "MIJOZ", izoh: sabab.trim().slice(0, 200) || "Mijoz bronni bekor qildi" });
  });
}

export async function sharhQoldir(_: FormHolat, fd: FormData): Promise<FormHolat> {
  const kod = m(fd, "kod");
  const baho = Number(fd.get("baho"));
  const matn = m(fd, "matn");
  if (!Number.isInteger(baho) || baho < 1 || baho > 5) return { xato: "Bahoni tanlang (1–5 yulduz)" };
  if (matn.length < 5) return { maydonXatolari: { matn: "Kamida bir-ikki so'z yozing" } };
  if (matn.length > 1000) return { maydonXatolari: { matn: "Sharh 1000 belgidan oshmasin" } };
  return bajar(async () => {
    const b = mijozBroni(kod);
    if (b.holat !== "YAKUNLANDI") throw new AmalXatosi("Sharhni xizmat yakunlangandan keyin qoldirish mumkin");
    if (ombor().sharhlar.some((s) => s.bronId === b.id)) throw new AmalXatosi("Bu bron uchun sharh allaqachon qoldirilgan");
    const [ism, fam] = b.mijozIsm.split(" ");
    await sharhSaqlaD({
      id: yangiId("s"), bronId: b.id, joyId: b.joyId, baho, matn,
      mijozIsm: fam ? `${ism} ${fam[0]}.` : ism, korinadi: true, hamkorJavobi: null, yaratilgan: new Date(),
    });
  });
}
