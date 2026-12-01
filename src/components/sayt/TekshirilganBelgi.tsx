import { cn } from "@/lib/cn";

/** To'lqinsimon chetli rozetka shakli (12 ta yumaloq "tishcha") — modul yuklanganda bir marta hisoblanadi */
const ROZETKA = (() => {
  const n = 12;
  const tashqi = 11.2;
  const ichki = 9.6;
  const nuqta = (r: number, a: number) => [12 + r * Math.cos(a), 12 + r * Math.sin(a)].map((x) => x.toFixed(2)).join(" ");
  let d = "";
  for (let i = 0; i < n; i++) {
    const a0 = ((i * 2) / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const a1 = (((i * 2 + 1) / (n * 2)) * Math.PI * 2) - Math.PI / 2;
    const a2 = (((i * 2 + 2) / (n * 2)) * Math.PI * 2) - Math.PI / 2;
    if (i === 0) d += `M${nuqta(ichki, a0)} `;
    d += `Q${nuqta(tashqi * 1.04, a1)} ${nuqta(ichki, a2)} `;
  }
  return d + "Z";
})();

/** Platforma tekshirgan joy belgisi: ko'k rozetka va oq tasdiq */
export function TekshirilganBelgi({ olcham = 18, className }: { olcham?: number; className?: string }) {
  return (
    <svg
      width={olcham}
      height={olcham}
      viewBox="0 0 24 24"
      role="img"
      aria-label="Tekshirilgan joy"
      className={cn("inline-block shrink-0 align-[-0.15em]", className)}
    >
      <title>Tekshirilgan joy</title>
      <path d={ROZETKA} fill="#1d8cf8" />
      <path d="M7.6 12.3l3 3 5.9-6.2" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
