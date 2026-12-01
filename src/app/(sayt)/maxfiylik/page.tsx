import type { Metadata } from "next";
import { HujjatSahifa } from "@/components/sayt/HujjatSahifa";
import { BRAND_NAME } from "@/config/brand";

export const metadata: Metadata = { title: "Maxfiylik siyosati" };

export default function Maxfiylik() {
  return (
    <HujjatSahifa
      sarlavha="Maxfiylik siyosati"
      yangilangan="1-dekabr, 2026"
      bolimlar={[
        {
          s: "Qanday ma'lumot yig'iladi",
          m: [
            "Bron qilganda: ism, telefon raqami, mashina modeli va davlat raqami, ixtiyoriy izoh.",
            "Profilda: siz qo'shgan mashinalar, bildirishnoma sozlamalari. Karta ulasangiz, faqat karta turi, oxirgi 4 raqami va amal qilish muddati saqlanadi — to'liq karta raqami saqlanmaydi.",
            "Sayt statistikasi uchun: ochilgan sahifalar va brauzeringizga berilgan anonim identifikator. Ism yoki telefon bunga bog'lanmaydi.",
          ],
        },
        {
          s: "Ma'lumot nima uchun ishlatiladi",
          m: [
            "Bronni amalga oshirish: siz tanlagan joy ismingiz, telefoningiz va mashinangizni ko'radi, shunda sizni kutadi va kerak bo'lsa qo'ng'iroq qiladi.",
            "Bronlaringiz tarixini va profilingizni ko'rsatish, keyingi bronni tezlashtirish.",
            "Platformani yaxshilash: qaysi sahifalar ko'p ochilishi va bronlar soni bo'yicha umumiy statistika.",
          ],
        },
        {
          s: "Kim ko'radi",
          m: [
            "Telefon raqamingizni faqat siz bron qilgan joy va platforma administratori ko'radi.",
            `${BRAND_NAME} ma'lumotlaringizni sotmaydi va reklama maqsadida uchinchi shaxslarga bermaydi. Qonun talab qilgan holatlar bundan mustasno.`,
          ],
        },
        {
          s: "Saqlash",
          m: [
            "Ma'lumotlar himoyalangan serverlarda saqlanadi. Bron tarixi hisob-kitob va nizolarni hal qilish uchun saqlanadi.",
            "Ma'lumotlaringizni o'chirishni yoki nusxasini so'rasangiz, istalgan bron qilgan joy orqali yoki platforma administratoriga murojaat qiling.",
          ],
        },
        {
          s: "Cookie fayllar",
          m: [
            "Sayt tanlangan rol, profil raqami va taqqoslash ro'yxatini eslab qolish uchun brauzeringizda kichik fayllar (cookie, localStorage) saqlaydi. Ularsiz sayt to'liq ishlamaydi.",
          ],
        },
      ]}
    />
  );
}
