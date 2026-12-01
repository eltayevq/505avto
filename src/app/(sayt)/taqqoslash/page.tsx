import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus, Trophy } from "lucide-react";
import { TekshirilganBelgi } from "@/components/sayt/TekshirilganBelgi";
import { Belgi, Karta, Reyting, tugma } from "@/components/ui";
import { TurBelgisi } from "@/components/sayt/TurBelgisi";
import { DarajaBelgisi } from "@/components/sayt/DarajaBelgisi";
import { OlibTashlash, TaqqoslashSinxron } from "@/components/sayt/TaqqoslashSinxron";
import { TanlovTugmasi, TaqqoslashTanlovi } from "@/components/sayt/TaqqoslashTanlovi";
import { joylarRoyxati } from "@/lib/sorovlar/joylar";
import { davomiylik, narx, narxOraligi } from "@/lib/format";
import { TUR_NOMI } from "@/lib/matnlar";

export const metadata: Metadata = { title: "Taqqoslash" };

export default async function TaqqoslashSahifasi({ searchParams }: { searchParams: Promise<{ j?: string }> }) {
  const { j } = await searchParams;
  const sluglar = (j ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3);
  const hammasi = await joylarRoyxati();
  const tanlov = hammasi.map((x) => ({ slug: x.slug, nom: x.nom, tur: x.tur, tuman: x.tuman, tekshirilgan: x.tekshirilgan }));
  const joylar = sluglar.map((s) => hammasi.find((x) => x.slug === s)).filter((x) => !!x);

  const engYaxshiReyting = Math.max(...joylar.map((x) => x.reyting.ortacha ?? 0));
  const engArzon = Math.min(...joylar.map((x) => x.minNarx ?? Infinity));
  const engMashhur = Math.max(...joylar.map((x) => x.bronSoni));

  const ustunlar = { gridTemplateColumns: `repeat(${joylar.length || 1}, minmax(0, 1fr))` };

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
      <TaqqoslashTanlovi joylar={tanlov} />
      <h1 className="text-3xl font-medium tracking-tight md:text-4xl">Taqqoslash</h1>
      <p className="mt-1 text-sm text-xira">3 tagacha joyni tanlang — narx, reyting va xizmatlar yonma-yon chiqadi.</p>

      {joylar.length === 0 ? (
        <div className="mt-6 max-w-lg">
          <TanlovTugmasi katta />
        </div>
      ) : (
        <div className="mt-6">
          <Karta className="p-0">
            {/* Ustunlar soni tanlangan joylar soniga teng: telefonda ham hammasi yonma-yon sig'adi */}
            <div className="grid divide-x divide-chiziq" style={ustunlar}>
              {joylar.map((x) => (
                <div key={x.id} className="min-w-0 p-3 md:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <TurBelgisi tur={x.tur} />
                    <OlibTashlash slug={x.slug} />
                  </div>
                  <p className="mt-3 line-clamp-2 text-[15px] font-semibold leading-snug md:text-base">{x.nom}</p>
                  <p className="truncate text-xs text-xira max-md:hidden">{x.manzil}</p>
                  <Link href={`/joylar/${x.slug}#bron`} className={tugma("asosiy", "sm", "mt-3 w-full px-2")}>
                    Bron<span className="max-md:hidden">&nbsp;qilish</span>
                  </Link>
                </div>
              ))}
            </div>
            {qatorlar.map((q) => (
              <div key={q.nom} className="border-t border-chiziq">
                <p className="px-3 pt-3 text-xs text-xira md:px-5">{q.nom}</p>
                <div className="grid divide-x divide-chiziq text-sm" style={ustunlar}>
                  {joylar.map((x) => (
                    <div key={x.id} className="min-w-0 break-words px-3 pb-3 pt-1.5 md:px-5 [&_*]:whitespace-normal">
                      {q.qiymat(x)}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </Karta>
          {joylar.length < 3 && (
            <div className="mt-3">
              <TanlovTugmasi katta />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
