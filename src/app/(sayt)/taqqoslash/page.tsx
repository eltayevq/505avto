import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus, Scale, Trophy } from "lucide-react";
import { TekshirilganBelgi } from "@/components/sayt/TekshirilganBelgi";
import { Belgi, BoshHolat, Karta, Reyting, tugma } from "@/components/ui";
import { TurBelgisi } from "@/components/sayt/TurBelgisi";
import { DarajaBelgisi } from "@/components/sayt/DarajaBelgisi";
import { OlibTashlash, TaqqoslashSinxron } from "@/components/sayt/TaqqoslashSinxron";
import { joylarRoyxati } from "@/lib/sorovlar/joylar";
import { davomiylik, narx, narxOraligi } from "@/lib/format";
import { TUR_NOMI } from "@/lib/matnlar";

export const metadata: Metadata = { title: "Taqqoslash" };

export default async function TaqqoslashSahifasi({ searchParams }: { searchParams: Promise<{ j?: string }> }) {
  const { j } = await searchParams;
  const sluglar = (j ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3);
  const hammasi = sluglar.length ? await joylarRoyxati() : [];
  const joylar = sluglar.map((s) => hammasi.find((x) => x.slug === s)).filter((x) => !!x);

  const engYaxshiReyting = Math.max(...joylar.map((x) => x.reyting.ortacha ?? 0));
  const engArzon = Math.min(...joylar.map((x) => x.minNarx ?? Infinity));
  const engMashhur = Math.max(...joylar.map((x) => x.bronSoni));

  const qatorlar: { nom: string; qiymat: (x: (typeof joylar)[number]) => React.ReactNode }[] = [
    { nom: "Turi", qiymat: (x) => TUR_NOMI[x.tur] },
    { nom: "Tuman", qiymat: (x) => x.tuman },
    {
      nom: "Reyting",
      qiymat: (x) => (
        <span className="inline-flex flex-wrap items-center gap-2">
          <Reyting ortacha={x.reyting.ortacha} soni={x.reyting.soni} />
          {joylar.length > 1 && x.reyting.ortacha === engYaxshiReyting && engYaxshiReyting > 0 && (
            <Belgi rang="yashil">
              <Trophy size={11} /> Eng yuqori
            </Belgi>
          )}
        </span>
      ),
    },
    { nom: "Bron turi", qiymat: (x) => <DarajaBelgisi daraja={x.bronDarajasi} /> },
    {
      nom: "Tekshirilgan",
      qiymat: (x) =>
        x.tekshirilgan ? (
          <span className="inline-flex items-center gap-1.5">
            <TekshirilganBelgi /> Ha
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xira">
            <Minus size={15} /> Yo&apos;q
          </span>
        ),
    },
    {
      nom: "Eng arzon xizmat",
      qiymat: (x) => (
        <span className="inline-flex flex-wrap items-center gap-2">
          {x.minNarx != null ? narx(x.minNarx) : "—"}
          {joylar.length > 1 && x.minNarx === engArzon && (
            <Belgi rang="yashil">
              <Check size={11} /> Arzonroq
            </Belgi>
          )}
        </span>
      ),
    },
    {
      nom: "Xizmat ko'rsatilgan",
      qiymat: (x) => (
        <span className="inline-flex flex-wrap items-center gap-2">
          {x.bronSoni} marta
          {joylar.length > 1 && x.bronSoni === engMashhur && engMashhur > 0 && <Belgi rang="kok">Mashhur</Belgi>}
        </span>
      ),
    },
    {
      nom: "Xizmatlar va narxlar",
      qiymat: (x) => (
        <ul className="space-y-2">
          {x.xizmatlarNarx.map((s) => (
            <li key={s.nom}>
              <p className="font-medium">{s.nom}</p>
              <p className="text-xs text-xira">
                {narxOraligi(s.narxDan, s.narxGacha)} · {davomiylik(s.davomiylik)}
              </p>
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 md:pt-10">
      <TaqqoslashSinxron urlSluglar={sluglar} />
      <h1 className="text-3xl font-medium tracking-tight md:text-4xl">Taqqoslash</h1>
      <p className="mt-1 text-sm text-xira">Joylar kartasidagi ⚖ tugmasi bilan 3 tagacha joy qo&apos;shing.</p>

      {joylar.length === 0 ? (
        <div className="mt-6">
          <BoshHolat belgi={<Scale size={36} />} sarlavha="Taqqoslash ro'yxati bo'sh" matn="Joylar ro'yxatidan 2–3 ta joyni tanlang.">
            <Link href="/joylar" className={tugma("asosiy", "sm")}>
              Joylarni ko&apos;rish
            </Link>
          </BoshHolat>
        </div>
      ) : (
        <div className="scroll-yashirin -mx-4 mt-6 overflow-x-auto px-4 pb-2">
          <Karta className="min-w-max p-0">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 w-36 bg-sirt p-4 text-left align-bottom text-xs font-medium text-xira md:w-48" />
                  {joylar.map((x) => (
                    <th key={x.id} className="w-64 min-w-64 border-l border-chiziq p-4 text-left align-top font-normal">
                      <div className="flex items-start justify-between gap-2">
                        <TurBelgisi tur={x.tur} />
                        <OlibTashlash slug={x.slug} />
                      </div>
                      <Link href={`/joylar/${x.slug}`} className="mt-3 block text-base font-semibold hover:underline">
                        {x.nom}
                      </Link>
                      <p className="truncate text-xs text-xira">{x.manzil}</p>
                      <Link href={`/joylar/${x.slug}#bron`} className={tugma("asosiy", "sm", "mt-3 w-full")}>
                        Bron qilish
                      </Link>
                    </th>
                  ))}
                  {joylar.length < 3 && (
                    <th className="w-56 min-w-56 border-l border-chiziq p-4 align-middle">
                      <Link href="/joylar" className="flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-chiziq p-6 text-sm text-xira hover:text-siyoh">
                        <Scale size={20} /> Yana joy qo&apos;shish
                      </Link>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {qatorlar.map((q) => (
                  <tr key={q.nom} className="border-t border-chiziq">
                    <td className="sticky left-0 z-10 bg-sirt p-4 align-top text-xira">{q.nom}</td>
                    {joylar.map((x) => (
                      <td key={x.id} className="border-l border-chiziq p-4 align-top">
                        {q.qiymat(x)}
                      </td>
                    ))}
                    {joylar.length < 3 && <td className="border-l border-chiziq" />}
                  </tr>
                ))}
              </tbody>
            </table>
          </Karta>
        </div>
      )}
    </div>
  );
}
