import type { Metadata } from "next";
import { CalendarCheck2, Clock4, Star, Wallet } from "lucide-react";
import { ArizaFormasi } from "@/components/hamkor/ArizaFormasi";
import { BRAND_NAME } from "@/config/brand";

export const metadata: Metadata = {
  title: "Hamkor bo'lish",
  description: `Avtoservis, moyka yoki detailing joyingizni ${BRAND_NAME}ga qo'shing va bronlarni onlayn qabul qiling.`,
};

const AFZALLIKLAR = [
  { belgi: CalendarCheck2, s: "Bo'sh vaqtlar to'ladi", j: "Mijozlar sizning bo'sh soatlaringizni ko'rib, o'zi band qiladi." },
  { belgi: Clock4, s: "Navbat va qo'ng'iroqlar kamayadi", j: "Har bir bron vaqti, xizmati va mashinasi bilan panelingizga tushadi." },
  { belgi: Star, s: "Haqiqiy sharhlar", j: "Faqat xizmatdan o'tgan mijozlar baho qoldiradi — yaxshi ish ko'rinadi." },
  { belgi: Wallet, s: "Oldindan to'lov yo'q", j: "Mijoz sizga joyida to'laydi. Test davrida platforma bepul." },
];

export default function HamkorBolish() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 md:pt-12">
      <h1 className="text-[36px] font-medium leading-[1.05] tracking-tight md:text-5xl">
        Joyingizni qo&apos;shing
        <br />
        <span className="text-xira">bronlarni onlayn oling</span>
      </h1>
      <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-[1fr_1.1fr]">
        <ul className="space-y-6">
          {AFZALLIKLAR.map((a) => (
            <li key={a.s} className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sirt">
                <a.belgi size={20} />
              </span>
              <span>
                <span className="block font-medium">{a.s}</span>
                <span className="block text-[15px] text-xira">{a.j}</span>
              </span>
            </li>
          ))}
          <li className="rounded-karta bg-sirt p-5 text-[15px]">
            <p className="font-medium">Qanday ulanadi</p>
            <ol className="mt-2 space-y-1 text-xira">
              <li>1. Arizani yuborasiz</li>
              <li>2. Biz qo&apos;ng&apos;iroq qilib, joyni tekshiramiz</li>
              <li>3. Xizmatlar, narxlar va jadvalni birga sozlaymiz</li>
              <li>4. Joyingiz saytda chiqadi va bronlar kela boshlaydi</li>
            </ol>
          </li>
        </ul>
        <ArizaFormasi />
      </div>
    </div>
  );
}
