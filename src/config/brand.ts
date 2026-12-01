/** Brend nomi. Nom tanlangach faqat shu qatorni o'zgartirish kifoya. */
export const BRAND_NAME = "505 Avto";

/** Saytning asosiy manzili (sitemap, ulashish havolalari uchun). Domen ulansa shu yerni yoki SAYT_URL o'zgaruvchisini yangilang. */
export const SAYT_URL = (process.env.SAYT_URL || "https://505avto-tebs.vercel.app").replace(/\/$/, "");

/** SOROV darajasida hamkor javob berishi kerak bo'lgan vaqt (daqiqa) */
export const SOROV_JAVOB_DAQIQA = 15;

/** Mijoz necha kun oldinga bron qila oladi */
export const BRON_OLDINGA_KUN = 14;

/** Bugungi kun uchun eng erta bron: hozirdan kamida shuncha daqiqa keyin */
export const MIN_OLDINDAN_DAQIQA = 30;
