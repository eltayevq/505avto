"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { BoshHolat, tugma } from "@/components/ui";

export default function XatoSahifa({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto max-w-md px-4 py-24">
      <BoshHolat belgi={<TriangleAlert size={36} />} sarlavha="Nimadir xato ketdi" matn="Sahifani qayta yuklab ko'ring. Muammo takrorlansa, birozdan keyin urinib ko'ring.">
        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={reset} className={tugma("asosiy", "sm")}>
            <RotateCcw size={14} /> Qayta urinish
          </button>
          <Link href="/" className={tugma("ikkilamchi", "sm")}>
            Bosh sahifaga
          </Link>
        </div>
        {error.digest && <p className="mt-4 text-xs text-xira">Xato kodi: {error.digest}</p>}
      </BoshHolat>
    </div>
  );
}
