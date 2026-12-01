import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Holat } from "@/lib/turlar";
import { HOLAT_NOMI } from "@/lib/matnlar";
import { reytingRangi } from "@/lib/reyting";

export function Karta({ className, ...p }: ComponentProps<"div">) {
  // Tashqaridan fon berilsa standart oq fonni qo'shmaymiz (CSS tartibi ziddiyati bo'lmasin)
  const fon = /(^|\s)bg-/.test(className ?? "") ? "" : "bg-sirt";
  return <div className={cn("rounded-karta shadow-karta", fon, className)} {...p} />;
}

type BelgiRang = "kulrang" | "kok" | "yashil" | "sariq" | "qizil" | "qora" | "binafsha" | "slate";
const BELGI_RANG: Record<BelgiRang, string> = {
  kulrang: "bg-sirt text-xira",
  kok: "bg-urgu-och text-urgu",
  yashil: "bg-yashil-och text-yashil",
  sariq: "bg-sariq-och text-sariq",
  qizil: "bg-qizil-och text-qizil",
  qora: "bg-siyoh text-white",
  binafsha: "bg-binafsha-och text-binafsha",
  slate: "bg-slate text-white",
};

export function Belgi({
  rang = "kulrang",
  className,
  children,
}: {
  rang?: BelgiRang;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium leading-none",
        BELGI_RANG[rang],
        className,
      )}
    >
      {children}
    </span>
  );
}

export const HOLAT_RANG: Record<Holat, BelgiRang> = {
  KUTILMOQDA: "sariq",
  VAQT_TAKLIF_QILINDI: "binafsha",
  TASDIQLANDI: "kok",
  JARAYONDA: "qora",
  YAKUNLANDI: "yashil",
  RAD_ETILDI: "qizil",
  BEKOR_QILINDI: "kulrang",
  KELMADI: "qizil",
};

const NUQTA: Record<Holat, string> = {
  KUTILMOQDA: "bg-[#d39b2a]",
  VAQT_TAKLIF_QILINDI: "bg-binafsha",
  TASDIQLANDI: "bg-siyoh",
  JARAYONDA: "bg-siyoh",
  YAKUNLANDI: "bg-yashil",
  RAD_ETILDI: "bg-qizil",
  BEKOR_QILINDI: "bg-xira-2",
  KELMADI: "bg-qizil",
};

/** Holat: neytral kulrang fon, rangni faqat kichik nuqta beradi */
export function HolatBelgisi({ holat, className }: { holat: string; className?: string }) {
  const h = holat as Holat;
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-fon px-2.5 py-1 text-xs font-medium leading-none text-siyoh", className)}>
      <span className={cn("size-1.5 rounded-full", NUQTA[h] ?? "bg-xira-2")} />
      {HOLAT_NOMI[h] ?? holat}
    </span>
  );
}

type TugmaTur = "asosiy" | "ikkilamchi" | "oq" | "xavfli" | "yashil" | "shaffof";
type TugmaOlcham = "sm" | "md" | "lg";
export function tugma(tur: TugmaTur = "asosiy", olcham: TugmaOlcham = "md", qoshimcha?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 select-none",
    olcham === "sm" && "h-9 rounded-[10px] px-3.5 text-sm",
    olcham === "md" && "h-11 rounded-xl px-5 text-sm",
    olcham === "lg" && "h-14 rounded-2xl px-6 text-base",
    tur === "asosiy" && "bg-siyoh text-white hover:bg-black/80",
    tur === "ikkilamchi" && "bg-sirt text-siyoh hover:bg-sirt-2",
    tur === "oq" && "bg-fon text-siyoh hover:bg-sirt",
    tur === "xavfli" && "bg-qizil-och text-qizil hover:bg-qizil/15",
    tur === "yashil" && "bg-yashil text-white hover:bg-yashil/90",
    tur === "shaffof" && "text-xira hover:bg-fon hover:text-siyoh",
    qoshimcha,
  );
}

export function Yulduzlar({ baho, olcham = 14, className }: { baho: number; olcham?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${baho} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          width={olcham}
          height={olcham}
          className={i <= Math.round(baho) ? "fill-siyoh text-siyoh" : "fill-sirt-2 text-sirt-2"}
        />
      ))}
    </span>
  );
}

export function Reyting({ ortacha, soni, className }: { ortacha: number | null; soni: number; className?: string }) {
  if (!soni || ortacha == null)
    return <span className={cn("text-xs text-xira", className)}>Hali sharh yo&apos;q</span>;
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm", className)}>
      <Star width={14} height={14} className={reytingRangi(ortacha).yulduz} />
      <span className={cn("font-semibold", reytingRangi(ortacha).raqam)}>{ortacha.toFixed(1)}</span>
      <span className="text-xira">({soni})</span>
    </span>
  );
}

export function BoshHolat({
  belgi,
  sarlavha,
  matn,
  children,
}: {
  belgi?: ReactNode;
  sarlavha: string;
  matn?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-karta bg-sirt px-6 py-12 text-center">
      {belgi && <div className="mb-3 text-xira-2">{belgi}</div>}
      <p className="font-semibold">{sarlavha}</p>
      {matn && <p className="mt-1 max-w-sm text-sm text-xira">{matn}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export function BolimSarlavha({
  children,
  havola,
  havolaMatn = "Barchasi",
  className,
}: {
  children: ReactNode;
  havola?: string;
  havolaMatn?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", className)}>
      <h2 className="text-[22px] font-medium tracking-tight">{children}</h2>
      {havola && (
        <Link href={havola} aria-label={havolaMatn} className="grid size-10 place-items-center rounded-full bg-sirt text-siyoh hover:bg-sirt-2">
          <ArrowRight size={20} />
        </Link>
      )}
    </div>
  );
}

export function MalumotQator({ nom, children }: { nom: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <span className="shrink-0 text-xira">{nom}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  );
}

/** O'lchamsiz asos: balandlik va enini alohida bering */
export const inputAsos =
  "rounded-xl border border-chiziq bg-fon px-3.5 text-[15px] outline-none transition placeholder:text-xira-2 focus:border-siyoh";
export const inputKlass = `${inputAsos} h-11 w-full`;
export const textareaKlass =
  "w-full rounded-xl border border-chiziq bg-fon px-3.5 py-2.5 text-[15px] outline-none transition placeholder:text-xira-2 focus:border-siyoh";
export const labelKlass = "mb-1.5 block text-sm text-xira";
