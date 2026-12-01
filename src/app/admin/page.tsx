import { muddatiOtganlarniYop } from "@/lib/sorovlar/bronlar";
import Link from "next/link";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Eye, MousePointerClick, Timer, Users } from "lucide-react";
import { umumiyStatistika, joylarStatistikasi } from "@/lib/sorovlar/statistika";
import { Belgi, Karta, Reyting } from "@/components/ui";
import { GorizontalChiziqlar, UstunGrafik } from "@/components/admin/Grafiklar";
import { HOLAT_NOMI, TUR_NOMI } from "@/lib/matnlar";
import { HOLATLAR, type Tur } from "@/lib/turlar";
import { sanaMatn, sanaQismlar } from "@/lib/vaqt";
import { HOLAT_RANG } from "@/components/ui";
import { SOROV_JAVOB_DAQIQA } from "@/config/brand";
import { cn } from "@/lib/cn";

export const metadata = { title: "Statistika" };

const DAVRLAR = [
  { kun: 7, nom: "7 kun" },
  { kun: 14, nom: "14 kun" },
  { kun: 30, nom: "30 kun" },
];

function farq(h: number, a: number) {
  if (!a) return null;
  return Math.round(((h - a) / a) * 100);
}

export default async function AdminStatistika({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  await muddatiOtganlarniYop();
  const { d } = await searchParams;
  const kun = DAVRLAR.find((x) => String(x.kun) === d)?.kun ?? 14;
  const [s, joylar] = await Promise.all([umumiyStatistika(kun), joylarStatistikasi(kun)]);
  const h = s.hozirgi;
  const konv = h.mehmonlar ? (h.bronlar / h.mehmonlar) * 100 : 0;
  const avvalKonv = s.avvalgi.mehmonlar ? (s.avvalgi.bronlar / s.avvalgi.mehmonlar) * 100 : 0;

  const kunQator = (k: (typeof s.kunlar)[number], qiymat: number) => {
    const q = sanaQismlar(k.sana);
    return { yorliq: `${Number(q.kun)} ${q.oy}`, toliq: sanaMatn(k.sana), qiymat };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">Statistika</h1>
          <p className="text-sm text-xira">
            {sanaMatn(s.joriy.boshSana, false)} – {sanaMatn(s.joriy.oxirSana, false)} · oldingi {kun} kunga nisbatan
          </p>
        </div>
        <div className="inline-flex rounded-xl bg-sirt p-1">
          {DAVRLAR.map((x) => (
            <Link
              key={x.kun}
              href={`/admin?d=${x.kun}`}
              className={cn("rounded-[10px] px-4 py-1.5 text-sm", kun === x.kun ? "bg-fon text-siyoh" : "text-xira hover:text-siyoh")}
            >
              {x.nom}
            </Link>
          ))}
        </div>
      </div>

      {s.kechikkan > 0 && (
        <Link href="/admin/bronlar?holat=kechikkan" className="flex items-center gap-3 rounded-karta bg-qizil-och p-4 text-sm text-qizil">
          <AlertTriangle size={18} />
          <span>
            <b>{s.kechikkan} ta so&apos;rov</b>ga hamkor {SOROV_JAVOB_DAQIQA} daqiqada javob bermagan. Ko&apos;rish →
          </span>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Tile belgi={<Users size={17} />} nom="Noyob mehmonlar" qiymat={h.mehmonlar} farq={farq(h.mehmonlar, s.avvalgi.mehmonlar)} izoh={`${h.korishlar.toLocaleString("ru-RU")} ta sahifa ko'rildi`} />
        <Tile belgi={<Eye size={17} />} nom="Joy sahifasini ochgan" qiymat={h.joyKorganlar} farq={farq(h.joyKorganlar, s.avvalgi.joyKorganlar)} izoh={`mehmonlarning ${h.mehmonlar ? Math.round((h.joyKorganlar / h.mehmonlar) * 100) : 0}%`} />
        <Tile belgi={<MousePointerClick size={17} />} nom="Bronlar" qiymat={h.bronlar} farq={farq(h.bronlar, s.avvalgi.bronlar)} izoh={`konversiya ${konv.toFixed(1)}% (avval ${avvalKonv.toFixed(1)}%)`} />
        <Tile
          belgi={<Timer size={17} />}
          nom="Hamkor o'rtacha javobi"
          qiymat={s.ortachaJavob != null ? `${s.ortachaJavob} daq` : "—"}
          izoh={`me'yor: ${SOROV_JAVOB_DAQIQA} daqiqa`}
          ogohlantirish={s.ortachaJavob != null && s.ortachaJavob > SOROV_JAVOB_DAQIQA}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Karta className="p-5">
          <p className="font-semibold">Noyob mehmonlar</p>
          <p className="mb-4 text-sm text-xira">Har kuni saytga kirgan turli odamlar soni</p>
          <UstunGrafik birlik="mehmon" qatorlar={s.kunlar.map((k) => kunQator(k, k.mehmonlar))} />
        </Karta>
        <Karta className="p-5">
          <p className="font-semibold">Yangi bronlar</p>
          <p className="mb-4 text-sm text-xira">Har kuni yaratilgan bronlar (barcha holatlar)</p>
          <UstunGrafik birlik="bron" qatorlar={s.kunlar.map((k) => kunQator(k, k.bronlar))} />
        </Karta>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Karta className="p-5">
          <p className="font-semibold">Voronka</p>
          <p className="mb-4 text-sm text-xira">Mehmondan xizmat olgan mijozgacha</p>
          <GorizontalChiziqlar
            qatorlar={[
              { nom: "Saytga kirgan mehmonlar", qiymat: h.mehmonlar },
              { nom: "Joy sahifasini ochgan", qiymat: h.joyKorganlar, izoh: foizMatn(h.joyKorganlar, h.mehmonlar) },
              { nom: "Bron qilgan mijozlar", qiymat: h.mijozlar, izoh: foizMatn(h.mijozlar, h.joyKorganlar) },
              { nom: "Xizmat olgan (yakunlangan bron)", qiymat: h.yakunlangan, izoh: foizMatn(h.yakunlangan, h.bronlar) + " bronlardan" },
            ]}
          />
        </Karta>
        <Karta className="p-5">
          <p className="font-semibold">Bronlar holati bo&apos;yicha</p>
          <p className="mb-4 text-sm text-xira">Shu davrda yaratilgan {h.bronlar} ta bron</p>
          <GorizontalChiziqlar
            qatorlar={HOLATLAR.filter((x) => s.holatlar[x]).map((x) => ({
              nom: <Belgi rang={HOLAT_RANG[x]}>{HOLAT_NOMI[x]}</Belgi>,
              qiymat: s.holatlar[x] ?? 0,
              izoh: foizMatn(s.holatlar[x] ?? 0, h.bronlar),
            }))}
          />
        </Karta>
      </div>

      <Karta className="overflow-hidden">
        <div className="flex items-center justify-between p-5 pb-3">
          <div>
            <p className="font-semibold">Joylar kesimida</p>
            <p className="text-sm text-xira">Kim qancha ko&apos;rildi va bronga aylandi</p>
          </div>
          <Link href="/admin/joylar" className="text-sm text-xira hover:text-siyoh">
            Barcha joylar →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-fon/70 text-left text-xs text-xira">
              <tr>
                <th className="px-5 py-2.5 font-medium">Joy</th>
                <th className="px-3 py-2.5 text-right font-medium">Ko&apos;rishlar</th>
                <th className="px-3 py-2.5 text-right font-medium">Noyob ko&apos;ruvchi</th>
                <th className="px-3 py-2.5 text-right font-medium">Bronlar</th>
                <th className="px-3 py-2.5 text-right font-medium">Konversiya</th>
                <th className="px-3 py-2.5 text-right font-medium">Yakunlangan</th>
                <th className="px-5 py-2.5 text-right font-medium">Reyting</th>
              </tr>
            </thead>
            <tbody>
              {joylar.map((j) => (
                <tr key={j.id} className="border-t border-chiziq hover:bg-fon/50">
                  <td className="px-5 py-2.5">
                    <Link href={`/admin/joylar/${j.id}`} className="font-medium hover:underline">
                      {j.nom}
                    </Link>
                    <span className="ml-2 text-xs text-xira">{TUR_NOMI[j.tur as Tur]}</span>
                    {!j.faol && <Belgi rang="qizil" className="ml-2">Nofaol</Belgi>}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{j.korishlar}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{j.noyob}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{j.bronlar}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{(j.konversiya * 100).toFixed(1)}%</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{j.yakunlangan}</td>
                  <td className="px-5 py-2.5 text-right">
                    <Reyting ortacha={j.reyting.ortacha} soni={j.reyting.soni} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Karta>

      <Karta className="p-5">
        <p className="font-semibold">Eng ko&apos;p ko&apos;rilgan sahifalar</p>
        <p className="mb-4 text-sm text-xira">Sahifa ko&apos;rishlar soni</p>
        <GorizontalChiziqlar qatorlar={s.sahifalar.map((p) => ({ nom: <code className="text-xs">{p.yol}</code>, qiymat: p.soni }))} />
      </Karta>
    </div>
  );
}

function foizMatn(q: number, j: number) {
  return j ? `${Math.round((q / j) * 100)}%` : "0%";
}

function Tile({
  belgi,
  nom,
  qiymat,
  farq,
  izoh,
  ogohlantirish,
}: {
  belgi: React.ReactNode;
  nom: string;
  qiymat: React.ReactNode;
  farq?: number | null;
  izoh?: string;
  ogohlantirish?: boolean;
}) {
  return (
    <Karta className="p-4">
      <div className="flex items-center justify-between text-xira">
        <span className="inline-flex items-center gap-2 text-sm">
          {belgi} {nom}
        </span>
        {farq != null && (
          <span className={cn("inline-flex items-center text-xs font-medium", farq >= 0 ? "text-yashil" : "text-qizil")}>
            {farq >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {Math.abs(farq)}%
          </span>
        )}
      </div>
      <p className={cn("mt-3 text-3xl font-semibold tracking-tight tabular-nums", ogohlantirish && "text-qizil")}>
        {typeof qiymat === "number" ? qiymat.toLocaleString("ru-RU") : qiymat}
      </p>
      {izoh && <p className="mt-1 text-xs text-xira">{izoh}</p>}
    </Karta>
  );
}
