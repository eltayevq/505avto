import Link from "next/link";
import { SearchX } from "lucide-react";
import { BoshHolat, tugma } from "@/components/ui";

export default function TopilmadiSahifa() {
  return (
    <div className="mx-auto max-w-md px-4 py-24">
      <BoshHolat belgi={<SearchX size={36} />} sarlavha="Sahifa topilmadi" matn="Havola eskirgan yoki bu sahifa o'chirilgan bo'lishi mumkin.">
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/" className={tugma("asosiy", "sm")}>
            Bosh sahifaga
          </Link>
          <Link href="/joylar" className={tugma("ikkilamchi", "sm")}>
            Joylar ro&apos;yxati
          </Link>
        </div>
      </BoshHolat>
    </div>
  );
}
