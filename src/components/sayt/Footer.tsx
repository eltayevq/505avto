import Link from "next/link";
import { BRAND_NAME } from "@/config/brand";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-16 bg-asfalt pb-20 text-white md:pb-0">
      <div className="yol-chizigi" aria-hidden />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Logo och />
          <p className="mt-3 max-w-md text-sm text-white/60">
            {BRAND_NAME} xizmatni o&apos;zi ko&apos;rsatmaydi: u sizni Toshkentdagi tekshirilgan servis, moyka va
            detailing joylari bilan bog&apos;laydi. To&apos;lov joyida, xizmatdan keyin amalga oshiriladi.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold">Mijozlarga</p>
          <ul className="space-y-2 text-white/60">
            <li><Link href="/joylar?tur=SERVIS" className="hover:text-white">Avtoservislar</Link></li>
            <li><Link href="/joylar?tur=MOYKA" className="hover:text-white">Moykalar</Link></li>
            <li><Link href="/joylar?tur=DETAILING" className="hover:text-white">Detailing</Link></li>
            <li><Link href="/mening-bronlarim" className="hover:text-white">Mening bronlarim</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold">Qanday ishlaydi</p>
          <ul className="space-y-2 text-white/60">
            <li>1. Joyni tanlang va taqqoslang</li>
            <li>2. Bo&apos;sh vaqtni band qiling</li>
            <li>3. Navbatsiz xizmat oling</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-white/60">
          © 2026 {BRAND_NAME}. Test rejimidagi MVP.
        </p>
      </div>
    </footer>
  );
}
