import Link from "next/link";
import { Smartphone } from "lucide-react";
import { tugma } from "@/components/ui";

/** Kirmagan foydalanuvchiga ko'rsatiladigan blok */
export function KirishTaklifi({ qayerga, matn }: { qayerga: string; matn: string }) {
  return (
    <div className="rounded-karta bg-sirt p-6">
      <span className="grid size-12 place-items-center rounded-full bg-fon">
        <Smartphone size={22} />
      </span>
      <p className="mt-4 text-[17px]">{matn}</p>
      <p className="mt-1 text-sm text-xira">Telefon raqamingizga SMS kod keladi — parol kerak emas.</p>
      <Link href={`/kirish?qayerga=${encodeURIComponent(qayerga)}`} className={tugma("asosiy", "lg", "mt-5 w-full")}>
        Kirish
      </Link>
    </div>
  );
}
