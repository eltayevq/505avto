import Link from "next/link";
import { SearchX } from "lucide-react";
import { BoshHolat, tugma } from "@/components/ui";

export function Topilmadi() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <BoshHolat belgi={<SearchX size={36} />} sarlavha="Sahifa topilmadi" matn="Havola eskirgan yoki bu yozuv o'chirilgan bo'lishi mumkin.">
        <Link href="/" className={tugma("asosiy", "sm")}>
          Bosh sahifaga
        </Link>
      </BoshHolat>
    </div>
  );
}
