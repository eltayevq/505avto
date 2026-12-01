import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { joyKunlikStatistika } from "@/lib/sorovlar/statistika";
import { reytinglar } from "@/lib/sorovlar/joylar";
import { Belgi, HolatBelgisi, Karta, Reyting, tugma } from "@/components/ui";
import { JoyFormasi, OchirishTugmasi, XizmatlarBoshqaruvi } from "@/components/admin/AdminFormalar";
import { JadvalSozlamalari } from "@/components/jadval/JadvalSozlamalari";
import { UstunGrafik } from "@/components/admin/Grafiklar";
import { TUR_NOMI } from "@/lib/matnlar";
import type { Tur } from "@/lib/turlar";
import { sanaMatn, sanaQismlar } from "@/lib/vaqt";
import { cn } from "@/lib/cn";

const TABLAR = [
  { k: "asosiy", nom: "Ma'lumotlar" },
  { k: "xizmatlar", nom: "Xizmatlar" },
  { k: "jadval", nom: "Jadval" },
  { k: "statistika", nom: "Statistika" },
  { k: "bronlar", nom: "Bronlar" },
];

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; yangi?: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const j = await db.joy.findUnique({ where: { id }, select: { nom: true } });
  return { title: j?.nom ?? "Joy" };
}

export default async function AdminJoy({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const tab = TABLAR.some((t) => t.k === sp.tab) ? sp.tab! : "asosiy";
  const joy = await db.joy.findUnique({
    where: { id },
    include: { xizmatlar: { orderBy: { tartib: "asc" }, include: { _count: { select: { bronlar: true } } } }, _count: { select: { bronlar: true } }, hamkorlar: { orderBy: { yaratilgan: "asc" } } },
  });
  if (!joy) notFound();
  const r = (await reytinglar([id])).get(id) ?? { ortacha: null, soni: 0 };

  return (
    <div className="space-y-5">
      <Link href="/admin/joylar" className="inline-flex items-center gap-1.5 text-sm text-xira hover:text-siyoh">
        <ArrowLeft size={16} /> Joylar
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-xira">
            {TUR_NOMI[joy.tur as Tur]} · {joy.tuman}
          </p>
          <h1 className="text-3xl font-medium tracking-tight">{joy.nom}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Reyting ortacha={r.ortacha} soni={r.soni} />
            {joy.faol ? <Belgi rang="yashil">Faol</Belgi> : <Belgi rang="qizil">Nofaol</Belgi>}
            {joy.tekshirilgan && <Belgi rang="kok">Tekshirilgan</Belgi>}
            <span className="text-sm text-xira">{joy._count.bronlar} ta bron</span>
          </div>
        </div>
        <Link href={`/joylar/${joy.slug}`} className={tugma("ikkilamchi", "sm")}>
          <ExternalLink size={14} /> Saytda ko&apos;rish
        </Link>
      </div>

      {sp.yangi && <p className="rounded-karta bg-yashil-och p-4 text-sm text-yashil">Joy yaratildi. Endi xizmatlarni qo&apos;shing va jadvalni tekshiring.</p>}

      <div className="scroll-yashirin flex gap-1 overflow-x-auto border-b border-chiziq">
        {TABLAR.map((t) => (
          <Link
            key={t.k}
            href={`/admin/joylar/${id}?tab=${t.k}`}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-3 pb-3 text-sm font-medium",
              tab === t.k ? "border-siyoh text-siyoh" : "border-transparent text-xira hover:text-siyoh",
            )}
          >
            {t.nom}
          </Link>
        ))}
      </div>

      {tab === "asosiy" && (
        <>
          <Karta className="p-5">
            <JoyFormasi joy={{ ...joy, hamkorTelefonlar: joy.hamkorlar.map((h) => h.telefon).join(", ") }} />
          </Karta>
          <Karta className="border border-qizil/20 p-5">
            <p className="font-semibold">Xavfli hudud</p>
            <p className="mb-3 text-sm text-xira">
              Joyni faqat bronlari bo&apos;lmasa o&apos;chirish mumkin. Aks holda uni nofaol qiling — saytdan yo&apos;qoladi, tarix saqlanadi.
            </p>
            <OchirishTugmasi turi="joy" id={joy.id} matn="Joyni o'chirish" />
          </Karta>
        </>
      )}

      {tab === "xizmatlar" && (
        <Karta className="p-5">
          <XizmatlarBoshqaruvi
            joyId={joy.id}
            ochiqQosh={!!sp.yangi && joy.xizmatlar.length === 0}
            xizmatlar={joy.xizmatlar.map((x) => ({ ...x, bronlar: x._count.bronlar }))}
          />
        </Karta>
      )}

      {tab === "jadval" && <JadvalSozlamalari joyId={joy.id} adminmi />}

      {tab === "statistika" && <JoyStat joyId={joy.id} />}

      {tab === "bronlar" && <JoyBronlari joyId={joy.id} />}
    </div>
  );
}

async function JoyStat({ joyId }: { joyId: string }) {
  const s = await joyKunlikStatistika(joyId, 30);
  const q = (sana: string, v: number) => {
    const x = sanaQismlar(sana);
    return { yorliq: `${Number(x.kun)} ${x.oy}`, toliq: sanaMatn(sana), qiymat: v };
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {[
          { n: "Sahifa ko'rishlar", v: s.jamiKorish },
          { n: "Noyob ko'ruvchilar", v: s.noyob },
          { n: "Bronlar", v: s.jamiBron, i: s.noyob ? `konversiya ${((s.jamiBron / s.noyob) * 100).toFixed(1)}%` : undefined },
        ].map((x) => (
          <Karta key={x.n} className="p-4">
            <p className="text-sm text-xira">{x.n}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{x.v}</p>
            {x.i && <p className="text-xs text-xira">{x.i}</p>}
          </Karta>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Karta className="p-5">
          <p className="mb-4 font-semibold">Joy sahifasini ko&apos;rishlar (30 kun)</p>
          <UstunGrafik birlik="ko'rish" qatorlar={s.kunlar.map((k) => q(k.sana, k.korishlar))} />
        </Karta>
        <Karta className="p-5">
          <p className="mb-4 font-semibold">Yangi bronlar (30 kun)</p>
          <UstunGrafik birlik="bron" qatorlar={s.kunlar.map((k) => q(k.sana, k.bronlar))} />
        </Karta>
      </div>
    </div>
  );
}

async function JoyBronlari({ joyId }: { joyId: string }) {
  const bronlar = await db.bron.findMany({ where: { joyId }, include: { xizmat: true }, orderBy: { yaratilgan: "desc" }, take: 50 });
  return (
    <Karta className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <tbody>
          {bronlar.map((b) => (
            <tr key={b.id} className="border-b border-chiziq last:border-0 hover:bg-fon/50">
              <td className="px-5 py-3">
                <Link href={`/admin/bronlar/${b.id}`} className="font-medium hover:underline">
                  {b.kod}
                </Link>
              </td>
              <td className="px-3 py-3">
                {sanaMatn(b.sana, false)}, {b.vaqt}
              </td>
              <td className="px-3 py-3">{b.xizmat.nom}</td>
              <td className="px-3 py-3 text-xira">{b.mijozIsm}</td>
              <td className="px-5 py-3 text-right">
                <HolatBelgisi holat={b.holat} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="p-4 text-center text-sm">
        <Link href={`/admin/bronlar?joy=${joyId}`} className="text-xira hover:text-siyoh">
          Barcha bronlarni filtr bilan ko&apos;rish →
        </Link>
      </p>
    </Karta>
  );
}
