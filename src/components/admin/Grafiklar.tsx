/**
 * Admin grafiklari: oddiy HTML ustunlar, CSS hover tooltip va jadval ko'rinishi.
 * Bitta seriya = bitta rang (ko'k), legenda o'rniga sarlavha nomlaydi.
 */
import { cn } from "@/lib/cn";

const SERIYA = "#1a1a1a";

function chiroyliMax(v: number) {
  // 4 ta teng oraliq, har biri 1/2/2.5/5 x 10^n — o'qda toza sonlar
  const xom = Math.max(1, v / 4);
  const d = Math.pow(10, Math.floor(Math.log10(xom)));
  const qadam = [1, 2, 2.5, 5, 10].map((m) => m * d).find((q) => q >= xom && Number.isInteger(q)) ?? 10 * d;
  return Math.max(4, Math.ceil(qadam) * 4);
}

function raqam(n: number) {
  return n.toLocaleString("ru-RU").replace(/ /g, " ");
}

export function UstunGrafik({
  qatorlar,
  birlik,
  balandlik = 180,
  jadvalSarlavha = "Sana",
}: {
  qatorlar: { yorliq: string; toliq: string; qiymat: number }[];
  birlik: string;
  balandlik?: number;
  jadvalSarlavha?: string;
}) {
  const max = chiroyliMax(Math.max(1, ...qatorlar.map((q) => q.qiymat)));
  const tiklar = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));
  const yorliqQadami = Math.ceil(qatorlar.length / 8);
  const oxirgi = qatorlar.length - 1;

  return (
    <div className="pt-3">
      <div className="flex gap-2">
        <div className="relative w-8 shrink-0 text-right text-[11px] text-xira" style={{ height: balandlik }}>
          {tiklar.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2 tabular-nums" style={{ bottom: `${(t / max) * 100}%` }}>
              {t >= 10000 ? `${Math.round(t / 1000)}K` : raqam(t)}
            </span>
          ))}
        </div>
        <div className="relative flex-1" style={{ height: balandlik }}>
          {tiklar.map((t) => (
            <span key={t} className="absolute inset-x-0 h-px bg-[#ececee]" style={{ bottom: `${(t / max) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px]" role="img" aria-label={`${birlik} kunlar bo'yicha`}>
            {qatorlar.map((q, i) => {
              const foiz = (q.qiymat / max) * 100;
              return (
                <div key={q.yorliq + i} className="group relative flex h-full min-w-0 flex-1 cursor-default items-end justify-center">
                  {q.qiymat > 0 && (
                    <span
                      className="w-full max-w-[24px] rounded-t-[4px] transition-opacity group-hover:opacity-80"
                      style={{ height: `${foiz}%`, background: SERIYA }}
                    />
                  )}
                  {i === oxirgi && q.qiymat > 0 && (
                    <span className="absolute text-[11px] font-semibold tabular-nums text-siyoh" style={{ bottom: `calc(${foiz}% + 4px)` }}>
                      {raqam(q.qiymat)}
                    </span>
                  )}
                  <span
                    className="pointer-events-none absolute z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-[4px] bg-siyoh px-2.5 py-1.5 text-xs text-white shadow-suzuvchi group-hover:block"
                    style={{ bottom: `calc(${Math.max(foiz, 4)}% + 10px)`, left: "50%" }}
                  >
                    <span className="block text-white/70">{q.toliq}</span>
                    <b className="tabular-nums">{raqam(q.qiymat)}</b> {birlik}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="ml-10 mt-2 flex gap-[2px] text-[11px] text-xira">
        {qatorlar.map((q, i) => (
          <span key={q.yorliq + i} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center">
            {(i % yorliqQadami === 0 && oxirgi - i >= yorliqQadami) || i === oxirgi ? q.yorliq : ""}
          </span>
        ))}
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs text-xira hover:text-siyoh">Jadval ko&apos;rinishi</summary>
        <div className="mt-2 max-h-56 overflow-auto rounded-[4px] border border-chiziq">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-fon">
              <tr>
                <th className="px-3 py-2 font-medium">{jadvalSarlavha}</th>
                <th className="px-3 py-2 text-right font-medium">{birlik}</th>
              </tr>
            </thead>
            <tbody>
              {qatorlar.map((q, i) => (
                <tr key={i} className="border-t border-chiziq">
                  <td className="px-3 py-1.5">{q.toliq}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{raqam(q.qiymat)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

/** Gorizontal chiziqlar: voronka yoki holatlar taqsimoti uchun */
export function GorizontalChiziqlar({
  qatorlar,
  className,
}: {
  qatorlar: { nom: React.ReactNode; qiymat: number; izoh?: string }[];
  className?: string;
}) {
  const max = Math.max(1, ...qatorlar.map((q) => q.qiymat));
  return (
    <div className={cn("space-y-3", className)}>
      {qatorlar.map((q, i) => (
        <div key={i}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{q.nom}</span>
            <span className="shrink-0 tabular-nums">
              <b>{raqam(q.qiymat)}</b>
              {q.izoh && <span className="ml-1.5 text-xs text-xira">{q.izoh}</span>}
            </span>
          </div>
          <div className="h-2.5 rounded-[4px] bg-fon">
            {q.qiymat > 0 && (
              <div className="h-full rounded-[4px]" style={{ width: `${Math.max(1.5, (q.qiymat / max) * 100)}%`, background: SERIYA }} />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
