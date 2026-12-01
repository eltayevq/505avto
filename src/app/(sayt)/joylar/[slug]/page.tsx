import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Navigation, Phone, Star } from "lucide-react";
import { BolimSarlavha, Karta, tugma } from "@/components/ui";
import { TaqqoslashTugmasi } from "@/components/sayt/TaqqoslashTugmasi";
import { TekshirilganBelgi } from "@/components/sayt/TekshirilganBelgi";
import { BronFormasi } from "@/components/bron/BronFormasi";
import { joyBatafsil } from "@/lib/sorovlar/joylar";
import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { profilOl } from "@/lib/sorovlar/profil";
import { davomiylik, narxOraligi } from "@/lib/format";
import { HAFTA_KUNLARI, TUR_NOMI } from "@/lib/matnlar";
import { haftaKuni, qanchaOldin, toshkentHozir, vaqtDaqiqa } from "@/lib/vaqt";
import { BRON_OLDINGA_KUN } from "@/config/brand";
import { cn } from "@/lib/cn";
import { reytingRangi } from "@/lib/reyting";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const joy = await joyBatafsil(slug);
  return { title: joy ? joy.nom : "Joy topilmadi" };
}

export default async function JoySahifasi({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const [joy, f] = await Promise.all([joyBatafsil(slug), joriyFoydalanuvchi()]);
  if (!joy || (!joy.faol && f.rol !== "ADMIN")) notFound();

  const hozir = toshkentHozir();
  // Profil to'ldirilgan bo'lsa (ism va mashina bor) — bron bir bosishda
  const profil = f.mijozTelefon ? await profilOl(f.mijozTelefon) : null;
  const mashina = profil?.mashinalar.find((m) => m.raqam);
  const tayyorProfil =
    profil && profil.ism && mashina
      ? { ism: profil.ism, telefon: profil.telefon, mashina: mashina.model, davlatRaqami: mashina.raqam }
      : null;
  const bugunKuni = haftaKuni(hozir.sana);
  const bugungi = joy.ishVaqtlari.find((i) => i.haftaKuni === bugunKuni);
  const hozirOchiq =
    !!bugungi && hozir.daqiqa >= vaqtDaqiqa(bugungi.ochilish) && hozir.daqiqa < vaqtDaqiqa(bugungi.yopilish);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <Link href="/joylar" className="inline-flex items-center gap-1.5 text-sm text-xira hover:text-siyoh">
        <ArrowLeft size={16} /> Joylar
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          {/* Sarlavha */}
          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-[34px] font-medium leading-[1.05] tracking-tight md:text-5xl">
                {joy.nom}
                {joy.tekshirilgan && <TekshirilganBelgi olcham={30} className="ml-2" />}
                <br />
                <span className="text-xira">
                  {TUR_NOMI[joy.tur].toLowerCase()}, {joy.tuman}
                </span>
              </h1>
              <TaqqoslashTugmasi slug={joy.slug} className="mt-1" />
            </div>
            {!joy.faol && <p className="mt-3 text-sm text-qizil">Nofaol joy — faqat admin ko&apos;radi</p>}

            <div className="mt-8 grid grid-cols-2 gap-y-6 md:grid-cols-4">
              {[
                {
                  y: "reyting",
                  q: joy.reyting.soni ? (
                    <span className={cn("inline-flex items-center gap-1", reytingRangi(joy.reyting.ortacha).raqam)}>
                      {joy.reyting.ortacha?.toFixed(1)} <Star size={14} className={reytingRangi(joy.reyting.ortacha).yulduz} />
                      <span className="text-xira">({joy.reyting.soni})</span>
                    </span>
                  ) : (
                    "hali yo'q"
                  ),
                },
                { y: "tasdiqlash", q: joy.bronDarajasi === "SOROV" ? "15 daqiqada" : "darhol" },
                {
                  y: hozirOchiq ? "hozir ochiq" : "hozir yopiq",
                  q: bugungi ? `${bugungi.ochilish} – ${bugungi.yopilish}` : "dam olish kuni",
                },
                {
                  y: "tekshiruv",
                  q: joy.tekshirilgan ? (
                    <span className="inline-flex items-center gap-1.5">
                      <TekshirilganBelgi /> tekshirilgan
                    </span>
                  ) : (
                    "tekshirilmagan"
                  ),
                },
              ].map((x, i) => (
                <div key={x.y} className={cn("min-w-0 px-4 first:pl-0", i % 2 === 1 && "border-l border-chiziq", i >= 2 && "md:border-l md:border-chiziq", i === 2 && "max-md:pl-0")}>
                  <p className="text-sm text-xira">{x.y}</p>
                  <p className="mt-0.5 text-[17px]">{x.q}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-x-8 gap-y-4 text-[15px] md:grid-cols-2">
              <div>
                <p className="text-sm text-xira">manzil</p>
                <p className="mt-0.5">
                  {joy.manzil}
                  {joy.moljal && <span className="text-xira"> · {joy.moljal}</span>}
                </p>
              </div>
              <div>
                <p className="text-sm text-xira">joy haqida</p>
                <p className="mt-0.5 leading-relaxed">{joy.tavsif}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <a href={`tel:${joy.telefon.replace(/\s/g, "")}`} className={tugma("ikkilamchi")}>
                <Phone size={16} /> {joy.telefon}
              </a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${joy.manzil}, Toshkent`)}`}
                target="_blank"
                rel="noreferrer"
                className={tugma("ikkilamchi")}
              >
                <Navigation size={16} /> Xaritada
              </a>
            </div>

          </div>

        </div>

        <aside id="bron" className="min-w-0 scroll-mt-20 lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Karta className="p-4 sm:p-5">
            {joy.faol ? (
              <BronFormasi
                key={sp.xizmat ?? "asosiy"}
                joyId={joy.id}
                daraja={joy.bronDarajasi}
                xizmatlar={joy.xizmatlar.map((x) => ({
                  id: x.id,
                  nom: x.nom,
                  narxDan: x.narxDan,
                  narxGacha: x.narxGacha,
                  davomiylik: x.davomiylik,
                }))}
                ochiqKunlar={joy.ishVaqtlari.map((i) => i.haftaKuni)}
                bugun={hozir.sana}
                oldingaKun={BRON_OLDINGA_KUN}
                boshlangichXizmat={sp.xizmat}
                mijozRolida={f.rol === "MIJOZ"}
                joySlug={joy.slug}
                profil={tayyorProfil}
              />
            ) : (
              <p className="text-sm text-xira">Bu joy hozir bron qabul qilmaydi.</p>
            )}
          </Karta>
        </aside>

        <div className="min-w-0 space-y-12 lg:col-start-1 lg:row-start-2">
          <section>
            <BolimSarlavha>Xizmatlar</BolimSarlavha>
            <div className="divide-y divide-chiziq border-y border-chiziq">
              {joy.xizmatlar.map((x) => (
                <Link
                  key={x.id}
                  href={`/joylar/${joy.slug}?xizmat=${x.id}#bron`}
                  scroll={false}
                  className="flex items-center justify-between gap-4 py-4 transition hover:opacity-70"
                >
                  <div className="min-w-0">
                    <p className="text-[15px]">{x.nom}</p>
                    <p className="text-sm text-xira">{davomiylik(x.davomiylik)}</p>
                  </div>
                  <p className="shrink-0 text-right text-[15px]">{narxOraligi(x.narxDan, x.narxGacha)}</p>
                </Link>
              ))}
            </div>
            <p className="mt-3 text-sm text-xira">Narx taxminiy, aniq narx joyida aytiladi. To&apos;lov xizmatdan keyin.</p>
          </section>

          <section>
            <BolimSarlavha>Ish vaqti</BolimSarlavha>
            <div className="grid gap-x-10 text-[15px] sm:grid-cols-2">
              {HAFTA_KUNLARI.map((nom, i) => {
                const iv = joy.ishVaqtlari.find((x) => x.haftaKuni === i + 1);
                const bugun = i + 1 === bugunKuni;
                return (
                  <div key={nom} className="flex justify-between border-b border-chiziq py-2.5">
                    <span className={bugun ? "" : "text-xira"}>
                      {nom}
                      {bugun && " · bugun"}
                    </span>
                    <span className={iv ? "" : "text-xira"}>{iv ? `${iv.ochilish} – ${iv.yopilish}` : "dam olish"}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <p className="text-sm text-xira">sharhlar</p>
            <div className="mt-0.5 flex items-center justify-between">
              <p className="text-[17px]">umumiy reyting</p>
              <p className={cn("inline-flex items-center gap-1 text-[17px]", reytingRangi(joy.reyting.ortacha).raqam)}>
                {joy.reyting.soni ? joy.reyting.ortacha?.toFixed(1) : "—"} <Star size={15} className={reytingRangi(joy.reyting.ortacha).yulduz} />
              </p>
            </div>
            {joy.sharhlar.length === 0 ? (
              <p className="mt-4 rounded-karta bg-sirt p-5 text-sm text-xira">
                Hali sharh yo&apos;q. Sharhni faqat shu joyda xizmat olgan mijozlar qoldira oladi.
              </p>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {joy.sharhlar.slice(0, 4).map((s) => (
                    <SharhKarta key={s.id} s={s} />
                  ))}
                </div>
                {joy.sharhlar.length > 4 && (
                  <details className="group mt-3">
                    <summary className={tugma("ikkilamchi", "md", "w-full cursor-pointer list-none group-open:hidden")}>
                      Yana {joy.sharhlar.length - 4} ta sharh
                    </summary>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {joy.sharhlar.slice(4).map((s) => (
                        <SharhKarta key={s.id} s={s} />
                      ))}
                    </div>
                  </details>
                )}
              </>
            )}
          </section>
        </div>

      </div>
    </div>
  );
}

function SharhKarta({ s }: { s: { baho: number; matn: string; mijozIsm: string; hamkorJavobi: string | null; yaratilgan: Date } }) {
  return (
    <div className="flex flex-col rounded-karta bg-sirt p-5">
      <p className="inline-flex items-center gap-1 text-[17px]">
        {s.baho} <Star size={14} className="fill-xira-2 text-xira-2" />
      </p>
      <p className="mt-2 flex-1 text-[15px] leading-snug text-xira">{s.matn}</p>
      {s.hamkorJavobi && <p className="mt-3 border-l-2 border-chiziq pl-3 text-sm text-xira">Joy javobi: {s.hamkorJavobi}</p>}
      <div className="mt-4 flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-full bg-fon text-sm">{s.mijozIsm.slice(0, 1)}</span>
        <span className="text-[15px]">{s.mijozIsm}</span>
        <span className="ml-auto text-xs text-xira">{qanchaOldin(s.yaratilgan)}</span>
      </div>
    </div>
  );
}
