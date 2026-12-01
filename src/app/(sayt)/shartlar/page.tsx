import type { Metadata } from "next";
import { HujjatSahifa } from "@/components/sayt/HujjatSahifa";
import { BRAND_NAME } from "@/config/brand";

export const metadata: Metadata = { title: "Foydalanish shartlari" };

export default function Shartlar() {
  return (
    <HujjatSahifa
      sarlavha="Foydalanish shartlari"
      yangilangan="1-dekabr, 2026"
      bolimlar={[
        {
          s: "Xizmat nima",
          m: [
            `${BRAND_NAME} — Toshkentdagi avtoservis, moyka va detailing joylarini topish, taqqoslash va bo'sh vaqtni band qilish platformasi.`,
            `${BRAND_NAME} avtomobilga xizmat ko'rsatmaydi. Xizmatni joyning o'zi (hamkor) ko'rsatadi va uning sifati, narxi hamda kafolati uchun hamkor javob beradi.`,
          ],
        },
        {
          s: "Bron qilish",
          m: [
            "«Darhol tasdiqlanadi» belgili joylarda bron shu zahoti tasdiqlanadi. Qolgan joylarda so'rov yuboriladi va joy 15 daqiqa ichida qabul qiladi, rad etadi yoki boshqa vaqt taklif qiladi.",
            "Joy javob bermay bron vaqti o'tib ketsa, so'rov avtomatik yopiladi.",
            "Bron qilganda haqiqiy ism, telefon va mashina ma'lumotlarini kiriting — joy siz bilan shu raqam orqali bog'lanadi.",
          ],
        },
        {
          s: "Bekor qilish va kelmaslik",
          m: [
            "Bronni bron sahifasidagi «Bronni bekor qilish» orqali istalgan vaqtda bekor qilishingiz mumkin. Iltimos, rejangiz o'zgarsa, oldindan bekor qiling.",
            "Ogohlantirmasdan kelmaslik joyga zarar keltiradi. Bunday holatlar qayta-qayta takrorlansa, bron qilish imkoniyati cheklanishi mumkin.",
          ],
        },
        {
          s: "Narx va to'lov",
          m: [
            "Saytdagi narxlar joy tomonidan ko'rsatilgan taxminiy narxlar. Yakuniy narx mashina holati va qo'shimcha ishlarga qarab joyda aniqlanadi.",
            `To'lov joyida, xizmatdan keyin to'g'ridan-to'g'ri joyga qilinadi. ${BRAND_NAME} oldindan pul olmaydi.`,
          ],
        },
        {
          s: "Sharhlar",
          m: [
            "Sharhni faqat bron qilib, xizmatdan o'tgan mijoz qoldira oladi. Haqoratli, yolg'on yoki reklama sharhlar o'chirilishi mumkin.",
          ],
        },
        {
          s: "Hamkorlar uchun",
          m: [
            "Hamkor o'z ma'lumotlari, narxlari va jadvalining to'g'riligi hamda tasdiqlangan bronlarni bajarish uchun javob beradi.",
            "Muntazam javob bermaslik, asossiz rad etish yoki shikoyatlar ko'payishi joyning saytdan vaqtincha olib tashlanishiga sabab bo'lishi mumkin.",
          ],
        },
        {
          s: "Javobgarlik",
          m: [
            `${BRAND_NAME} joylar haqidagi ma'lumotni tekshirishga harakat qiladi, lekin xizmat natijasi, shikast yoki yo'qotishlar uchun javobgar emas — bunday masalalar joy bilan hal qilinadi.`,
            "Platforma hozir test rejimida ishlaydi; ayrim funksiyalar o'zgarishi mumkin.",
          ],
        },
      ]}
    />
  );
}
