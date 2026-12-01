"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy } from "lucide-react";

export function NusxaTugmasi({ matn }: { matn: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(matn);
          setOk(true);
          setTimeout(() => setOk(false), 1500);
        } catch {
          /* clipboard ruxsat berilmagan */
        }
      }}
      className="grid size-8 place-items-center rounded-[4px] text-xira hover:bg-fon hover:text-siyoh"
      aria-label="Nusxa olish"
      title="Nusxa olish"
    >
      {ok ? <Check size={15} className="text-yashil" /> : <Copy size={15} />}
    </button>
  );
}

/** Belgilangan vaqtgacha qolgan daqiqa:soniya */
export function Taymer({ gacha, className }: { gacha: string; className?: string }) {
  const [qoldi, setQoldi] = useState<number | null>(null);
  useEffect(() => {
    const yangila = () => setQoldi(Math.max(0, new Date(gacha).getTime() - Date.now()));
    yangila();
    const t = setInterval(yangila, 1000);
    return () => clearInterval(t);
  }, [gacha]);
  if (qoldi === null) return <span className={className}>--:--</span>;
  const d = Math.floor(qoldi / 60000);
  const s = Math.floor((qoldi % 60000) / 1000);
  return (
    <span className={className} suppressHydrationWarning>
      {String(d).padStart(2, "0")}:{String(s).padStart(2, "0")}
    </span>
  );
}

/** Sahifani har N soniyada yangilaydi (hamkor javobini kutish uchun) */
export function AvtoYangilash({ soniya = 15 }: { soniya?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, soniya * 1000);
    return () => clearInterval(t);
  }, [router, soniya]);
  return null;
}
