import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarPlus, Clock3, MapPin, Navigation, Phone, ShieldCheck } from "lucide-react";
import { Belgi, BolimSarlavha, Karta, Reyting, tugma, Yulduzlar } from "@/components/ui";
import { TurBelgisi } from "@/components/sayt/TurBelgisi";
import { DarajaBelgisi } from "@/components/sayt/DarajaBelgisi";
import { TaqqoslashTugmasi } from "@/components/sayt/TaqqoslashTugmasi";
import { BronFormasi } from "@/components/bron/BronFormasi";
import { joyBatafsil } from "@/lib/sorovlar/joylar";
import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { davomiylik, narxOraligi } from "@/lib/format";
import { HAFTA_KUNLARI, TUR_NOMI } from "@/lib/matnlar";
import { haftaKuni, qanchaOldin, toshkentHozir, vaqtDaqiqa } from "@/lib/vaqt";
import { BRON_OLDINGA_KUN } from "@/config/brand";
import { cn } from "@/lib/cn";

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
  const bugunKuni = haftaKuni(hozir.sana);
  const bugungi = joy.ishVaqtlari.find((i) => i.haftaKuni === bugunKuni);
  const hozirOchiq =
    !!bugungi && hozir.daqiqa >= vaqtDaqiqa(bugungi.ochilish) && hozir.daqiqa < vaqtDaqiqa(bugungi.yopilish);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6">
      <Link href="/joylar" className="inline-flex items-center gap-1.5 text-sm text-xira hover:text-siyoh">
        <ArrowLeft size={16} /> Joylar
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start">
        <div className="min-w-0 space-y-6">
          {/* Sarlavha */}
          <Karta className="p-5">
            <div className="flex items-start gap-4">
              <TurBelgisi tur={joy.tur} olcham="lg" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-xira">{TUR_NOMI[joy.tur]}</p>
                <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{joy.nom}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Reyting ortacha={joy.reyting.ortacha} soni={joy.reyting.soni} />
                  {joy.tekshirilgan ? (
                    <Belgi rang="kok">
                      <ShieldCheck size={12} /> Tekshirilgan
                    </Belgi>
                  ) : (
                    <Belgi>Tekshirilmagan</Belgi>
                  )}
                  <DarajaBelgisi daraja={joy.bronDarajasi} />
                  {!joy.faol && <Belgi rang="qizil">Nofaol (faqat admin ko&apos;radi)</Belgi>}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex gap-2.5">
                <MapPin size={18} className="mt-0.5 shrink-0 text-xira" />
                <div>
                  <p className="font-medium">
                    {joy.tuman}, {joy.manzil}
                  </p>
                  {joy.moljal && <p className="text-xira">Mo&apos;ljal: {joy.moljal}</p>}
                </div>
              </div>
              <div className="flex gap-2.5">
                <Clock3 size={18} className="mt-0.5 shrink-0 text-xira" />
                <div>
                  <p className={cn("font-medium", hozirOchiq ? "text-yashil" : "text-qizil")}>
                    {hozirOchiq ? "Hozir ochiq" : "Hozir yopiq"}
                  </p>
                  <p className="text-xira">
                    {bugungi ? `Bugun ${bugungi.ochilish} – ${bugungi.yopilish}` : "Bugun dam olish kuni"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <a href="#bron" className={tugma("asosiy", "md", "lg:hidden")}>
                <CalendarPlus size={17} /> Vaqt tanlash
              </a>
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
              <TaqqoslashTugmasi slug={joy.slug} matnli />
            </div>
          </Karta>

          <section>
            <BolimSarlavha>Joy haqida</BolimSarlavha>
            <Karta className="p-5 text-sm leading-relaxed text-siyoh/85">
              {joy.tavsif}
              {joy.bronSoni > 0 && (
                <p className="mt-3 text-xira">
                  Platforma orqali {joy.bronSoni} marta xizmat ko&apos;rsatilgan.
                </p>
              )}
            </Karta>
          </section>

          <section>
            <BolimSarlavha>Xizmatlar va narxlar</BolimSarlavha>
            <Karta className="divide-y divide-chiziq">
              {joy.xizmatlar.map((x) => (
                <Link
                  key={x.id}
                  href={`/joylar/${joy.slug}?xizmat=${x.id}#bron`}
                  scroll={false}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-fon/60"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{x.nom}</p>
                    <p className="text-sm text-xira">{davomiylik(x.davomiylik)}</p>
                  </div>
                  <p className="shrink-0 text-right text-sm font-semibold">{narxOraligi(x.narxDan, x.narxGacha)}</p>
                </Link>
              ))}
            </Karta>
            <p className="mt-2 px-1 text-xs text-xira">
              Narxlar taxminiy. Aniq narx mashina holatiga qarab joyida aytiladi va xizmatdan keyin to&apos;lanadi.
            </p>
          </section>

          <section>
            <BolimSarlavha>Ish vaqti</BolimSarlavha>
            <Karta className="grid gap-x-8 p-5 text-sm sm:grid-cols-2">
              {HAFTA_KUNLARI.map((nom, i) => {
                const iv = joy.ishVaqtlari.find((x) => x.haftaKuni === i + 1);
                const bugun = i + 1 === bugunKuni;
                return (
                  <div key={nom} className={cn("flex justify-between py-1.5", bugun && "font-semibold")}>
                    <span className={bugun ? "" : "text-xira"}>
                      {nom}
                      {bugun && " (bugun)"}
                    </span>
                    <span className={iv ? "" : "text-qizil"}>{iv ? `${iv.ochilish} – ${iv.yopilish}` : "Dam olish"}</span>
                  </div>
                );
              })}
            </Karta>
          </section>

          <section>
            <BolimSarlavha>Sharhlar</BolimSarlavha>
            <Karta className="p-5">
              {joy.reyting.soni > 0 ? (
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                  <div className="text-center sm:w-40">
                    <p className="text-5xl font-semibold tracking-tight">{joy.reyting.ortacha?.toFixed(1)}</p>
                    <Yulduzlar baho={joy.reyting.ortacha ?? 0} className="mt-1" />
                    <p className="mt-1 text-sm text-xira">{joy.reyting.soni} ta sharh</p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((b) => {
                      const n = joy.bahoTaqsimoti[b] ?? 0;
                      return (
                        <div key={b} className="flex items-center gap-2 text-sm">
                          <span className="w-3 text-xira">{b}</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-[4px] bg-fon">
                            <div className="h-full rounded-[4px] bg-amber-400" style={{ width: `${(n / joy.reyting.soni) * 100}%` }} />
                          </div>
                          <span className="w-6 text-right text-xira">{n}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-xira">
                  Hali sharh yo&apos;q. Sharhni faqat shu joyda xizmat olgan mijozlar qoldira oladi.
                </p>
              )}
            </Karta>
            {joy.sharhlar.length > 0 && (
              <div className="mt-3 space-y-3">
                {joy.sharhlar.slice(0, 5).map((s) => (
                  <Karta key={s.id} className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-[4px] bg-fon text-sm font-semibold">
                          {s.mijozIsm.slice(0, 1)}
                        </span>
                        <div>
                          <p className="text-sm font-medium">{s.mijozIsm}</p>
                          <p className="text-xs text-xira">{qanchaOldin(s.yaratilgan)}</p>
                        </div>
                      </div>
                      <Yulduzlar baho={s.baho} />
                    </div>
                    <p className="mt-3 text-sm leading-relaxed">{s.matn}</p>
                    {s.hamkorJavobi && (
                      <div className="mt-3 rounded-[4px] bg-fon p-3 text-sm">
                        <p className="text-xs font-medium text-xira">Joy javobi</p>
                        <p className="mt-0.5">{s.hamkorJavobi}</p>
                      </div>
                    )}
                    <p className="mt-3 inline-flex items-center gap-1 text-xs text-xira">
                      <ShieldCheck size={12} className="text-yashil" /> Platforma orqali xizmat olgan mijoz
                    </p>
                  </Karta>
                ))}
                {joy.sharhlar.length > 5 && (
                  <details className="group">
                    <summary className={tugma("ikkilamchi", "md", "w-full cursor-pointer list-none group-open:hidden")}>
                      Yana {joy.sharhlar.length - 5} ta sharhni ko&apos;rsatish
                    </summary>
                    <div className="space-y-3">
                      {joy.sharhlar.slice(5).map((s) => (
                        <Karta key={s.id} className="p-5">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <span className="grid size-9 place-items-center rounded-[4px] bg-fon text-sm font-semibold">
                                {s.mijozIsm.slice(0, 1)}
                              </span>
                              <div>
                                <p className="text-sm font-medium">{s.mijozIsm}</p>
                                <p className="text-xs text-xira">{qanchaOldin(s.yaratilgan)}</p>
                              </div>
                            </div>
                            <Yulduzlar baho={s.baho} />
                          </div>
                          <p className="mt-3 text-sm leading-relaxed">{s.matn}</p>
                          {s.hamkorJavobi && (
                            <div className="mt-3 rounded-[4px] bg-fon p-3 text-sm">
                              <p className="text-xs font-medium text-xira">Joy javobi</p>
                              <p className="mt-0.5">{s.hamkorJavobi}</p>
                            </div>
                          )}
                          <p className="mt-3 inline-flex items-center gap-1 text-xs text-xira">
                            <ShieldCheck size={12} className="text-yashil" /> Platforma orqali xizmat olgan mijoz
                          </p>
                        </Karta>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            )}
          </section>
        </div>

        <aside id="bron" className="min-w-0 scroll-mt-20 lg:sticky lg:top-20">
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
              />
            ) : (
              <p className="text-sm text-xira">Bu joy hozir bron qabul qilmaydi.</p>
            )}
          </Karta>
        </aside>
      </div>
    </div>
  );
}
