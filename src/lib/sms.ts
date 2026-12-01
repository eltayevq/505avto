/**
 * SMS yuborish (Eskiz.uz).
 * ESKIZ_EMAIL va ESKIZ_PAROL o'rnatilmagan bo'lsa — test rejimi: SMS yuborilmaydi, kod ekranda ko'rsatiladi.
 */
const ESKIZ = "https://notify.eskiz.uz/api";

export function smsTestRejimi() {
  return !process.env.ESKIZ_EMAIL || !process.env.ESKIZ_PAROL;
}

let token: { qiymat: string; olingan: number } | null = null;

async function eskizToken(yangila = false): Promise<string> {
  // Eskiz tokeni 30 kun amal qiladi; xotirada 1 kun saqlaymiz
  if (!yangila && token && Date.now() - token.olingan < 24 * 3600 * 1000) return token.qiymat;
  const fd = new FormData();
  fd.set("email", process.env.ESKIZ_EMAIL!);
  fd.set("password", process.env.ESKIZ_PAROL!);
  const r = await fetch(`${ESKIZ}/auth/login`, { method: "POST", body: fd, cache: "no-store" });
  if (!r.ok) throw new Error(`Eskiz login xatosi: ${r.status}`);
  const d = (await r.json()) as { data?: { token?: string } };
  if (!d.data?.token) throw new Error("Eskiz token qaytarmadi");
  token = { qiymat: d.data.token, olingan: Date.now() };
  return token.qiymat;
}

/** telefon: "+998 90 123 45 67" ko'rinishida */
export async function smsYubor(telefon: string, matn: string): Promise<void> {
  if (smsTestRejimi()) return;
  const raqam = telefon.replace(/\D/g, "");
  const yubor = async (t: string) => {
    const fd = new FormData();
    fd.set("mobile_phone", raqam);
    fd.set("message", matn);
    fd.set("from", process.env.ESKIZ_YUBORUVCHI || "4546");
    return fetch(`${ESKIZ}/message/sms/send`, { method: "POST", body: fd, headers: { Authorization: `Bearer ${t}` }, cache: "no-store" });
  };
  let r = await yubor(await eskizToken());
  if (r.status === 401) r = await yubor(await eskizToken(true));
  if (!r.ok) {
    console.error("Eskiz SMS xatosi", r.status, await r.text().catch(() => ""));
    throw new Error("SMS yuborilmadi");
  }
}
