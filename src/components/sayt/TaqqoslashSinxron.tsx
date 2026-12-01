"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { taqqoslashOrnat, taqqoslashAlmashtir, useTaqqoslash } from "@/lib/taqqoslashStore";
import { X } from "lucide-react";
import { tanlovniYop } from "./TaqqoslashTanlovi";

/** URL va brauzerdagi taqqoslash ro'yxatini moslashtiradi */
export function TaqqoslashSinxron({ urlSluglar }: { urlSluglar: string[] }) {
  const router = useRouter();
  const saqlangan = useTaqqoslash();
  const urlKalit = urlSluglar.join(",");
  const saqlanganKalit = saqlangan.join(",");

  useEffect(() => {
    if (urlKalit) {
      if (urlKalit !== saqlanganKalit) taqqoslashOrnat(urlKalit.split(","));
    } else if (saqlanganKalit) {
      router.replace(`/taqqoslash?j=${saqlanganKalit}`);
    }
    // faqat URL o'zgarganda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlKalit]);

  useEffect(() => {
    if (saqlanganKalit !== urlKalit) {
      router.replace(saqlanganKalit ? `/taqqoslash?j=${saqlanganKalit}` : "/taqqoslash");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saqlanganKalit]);

  // sahifadan chiqilganda tanlov oynasi ochiq qolib ketmasin
  useEffect(() => tanlovniYop, []);

  return null;
}

export function OlibTashlash({ slug }: { slug: string }) {
  return (
    <button
      onClick={() => taqqoslashAlmashtir(slug)}
      className="grid size-8 place-items-center rounded-full bg-fon text-xira hover:text-siyoh"
      aria-label="Olib tashlash"
    >
      <X size={15} />
    </button>
  );
}
