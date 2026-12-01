import Link from "next/link";
import { Star } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Holat } from "@/lib/turlar";
import { HOLAT_NOMI } from "@/lib/matnlar";

export function Karta({ className, ...p }: ComponentProps<"div">) {
  // Tashqaridan fon yoki chegara rangi berilsa, standartini qo'shmaymiz (CSS tartibi ziddiyati bo'lmasin)
  const k = className ?? "";
  const fon = /(^|\s)bg-/.test(k) ? "" : "bg-sirt";
  const chiziq = /(^|\s)border-(?!\d|[xytblr]-?\d|dashed|solid|0)/.test(k) ? "" : "border-chiziq";
  return <div className={cn("rounded-karta border", chiziq, fon, className)} {...p} />;
}

type BelgiRang = "kulrang" | "kok" | "yashil" | "sariq" | "qizil" | "qora" | "binafsha" | "signal" | "chiziqli";
const BELGI_RANG: Record<BelgiRang, string> = {
  kulrang: "bg-fon text-xira",
  kok: "bg-urgu-och text-urgu",
  yashil: "bg-yashil-och text-yashil",
  sariq: "bg-sariq-och text-sariq",
  qizil: "bg-qizil-och text-qizil",
  qora: "bg-siyoh text-white",
  binafsha: "bg-binafsha-och text-binafsha",
  signal: "bg-signal text-siyoh",
  chiziqli: "border border-chiziq bg-sirt text-xira",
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
        "inline-flex items-center gap-1 whitespace-nowrap rounded-[3px] px-2 py-0.5 text-xs font-semibold",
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

export function HolatBelgisi({ holat, className }: { holat: string; className?: string }) {
  const h = holat as Holat;
  return (
    <Belgi rang={HOLAT_RANG[h] ?? "kulrang"} className={className}>
      {HOLAT_NOMI[h] ?? holat}
    </Belgi>
  );
}

type TugmaTur = "asosiy" | "signal" | "ikkilamchi" | "oq" | "xavfli" | "yashil" | "shaffof";
type TugmaOlcham = "sm" | "md" | "lg";
export function tugma(tur: TugmaTur = "asosiy", olcham: TugmaOlcham = "md", qoshimcha?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-[4px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 select-none",
    olcham === "sm" && "h-9 px-3.5 text-sm",
    olcham === "md" && "h-11 px-5 text-sm",
    olcham === "lg" && "h-12 px-6 text-base",
    tur === "asosiy" && "bg-siyoh text-white hover:bg-black",
    tur === "signal" && "bg-signal text-siyoh hover:brightness-95",
    tur === "ikkilamchi" && "border border-siyoh/80 bg-sirt text-siyoh hover:bg-siyoh hover:text-white",
    tur === "oq" && "border border-chiziq bg-sirt text-siyoh hover:border-siyoh",
    tur === "xavfli" && "border border-qizil/20 bg-qizil-och text-qizil hover:bg-qizil/15",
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
          className={i <= Math.round(baho) ? "fill-signal text-[#d9a900]" : "fill-chiziq text-chiziq"}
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
      <Star width={14} height={14} className="fill-signal text-[#d9a900]" />
      <span className="font-semibold">{ortacha.toFixed(1)}</span>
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
    <div className="flex flex-col items-center justify-center rounded-karta border border-dashed border-xira-2 bg-sirt px-6 py-12 text-center">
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
      <h2 className="text-2xl leading-none">{children}</h2>
      {havola && (
        <Link href={havola} className="text-sm text-xira hover:text-siyoh">
          {havolaMatn} →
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
  "rounded-[4px] border border-chiziq bg-sirt px-3.5 text-sm outline-none transition placeholder:text-xira-2 focus:border-siyoh/40 focus:ring-4 focus:ring-siyoh/5";
export const inputKlass = `${inputAsos} h-11 w-full`;
export const textareaKlass =
  "w-full rounded-[4px] border border-chiziq bg-sirt px-3.5 py-2.5 text-sm outline-none transition placeholder:text-xira-2 focus:border-siyoh/40 focus:ring-4 focus:ring-siyoh/5";
export const labelKlass = "mb-1.5 block text-sm font-medium";
