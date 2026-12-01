import Link from "next/link";
import { BRAND_NAME } from "@/config/brand";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-chiziq pb-28 md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-md text-sm text-xira">
            {BRAND_NAME} xizmatni o&apos;zi ko&apos;rsatmaydi: u sizni Toshkentdagi tekshirilgan servis, moyka va
            detailing joylari bilan bog&apos;laydi. To&apos;lov joyida, xizmatdan keyin amalga oshiriladi.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold">Mijozlarga</p>
          <ul className="space-y-2 text-xira">
            <li><Link href="/joylar?tur=SERVIS" className="hover:text-siyoh">Avtoservislar</Link></li>
            <li><Link href="/joylar?tur=MOYKA" className="hover:text-siyoh">Moykalar</Link></li>
            <li><Link href="/joylar?tur=DETAILING" className="hover:text-siyoh">Detailing</Link></li>
            <li><Link href="/mening-bronlarim" className="hover:text-siyoh">Mening bronlarim</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold">Hamkorlarga</p>
          <ul className="space-y-2 text-xira">
            <li><Link href="/hamkor-bolish" className="hover:text-siyoh">Hamkor bo&apos;lish</Link></li>
            <li><Link href="/hamkor" className="hover:text-siyoh">Hamkor paneli</Link></li>
            <li><Link href="/shartlar" className="hover:text-siyoh">Foydalanish shartlari</Link></li>
            <li><Link href="/maxfiylik" className="hover:text-siyoh">Maxfiylik siyosati</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold">Qanday ishlaydi</p>
          <ul className="space-y-2 text-xira">
            <li>1. Joyni tanlang va taqqoslang</li>
            <li>2. Bo&apos;sh vaqtni band qiling</li>
            <li>3. Navbatsiz xizmat oling</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-chiziq">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-xira">
          © 2026 {BRAND_NAME}. Test rejimidagi MVP.
        </p>
      </div>
    </footer>
  );
}
