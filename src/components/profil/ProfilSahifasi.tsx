"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Bell, CalendarCheck2, Car, Check, ChevronLeft, ChevronRight, CreditCard, Globe, IdCard, LifeBuoy, Loader2, LogOut, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  bildirishnomaSaqla,
  ismniSaqla,
  kartaniAsosiy,
  kartaniOchir,
  kartaQosh,
  mashinaniOchir,
  mashinaQosh,
  obunaniOzgartir,
} from "@/actions/profil";
import { chiqishAmali } from "@/actions/kirish";
import type { FormHolat } from "@/actions/bron";
import { HolatBelgisi, inputKlass, tugma } from "@/components/ui";
import { OBUNA_REJALAR, type BildirishnomaT, type ProfilT } from "@/lib/profil";
import { cn } from "@/lib/cn";
import { sanaMatn, sanaQismlar } from "@/lib/vaqt";

export interface ProfilBronT {
  kod: string;
  sana: string;
  vaqt: string;
  holat: string;
  joyNomi: string;
  xizmat: string;
}

function useAmal() {
  const [kutish, boshla] = useTransition();
  const [xato, setXato] = useState("");
  const bajar = (fn: () => Promise<FormHolat>, keyin?: () => void) =>
    boshla(async () => {
      const r = await fn();
      setXato(r.xato ?? "");
      if (!r.xato) keyin?.();
    });
  return { kutish, xato, bajar };
}

/** Bo'lim ichidagi tushuntirish va mazmun (sarlavha sahifaning o'zida) */
function Bolim({ izoh, children }: { nom?: string; izoh?: string; children: React.ReactNode }) {
  return (
    <section>
      {izoh && <p className="mb-4 text-sm text-xira">{izoh}</p>}
      {children}
    </section>
  );
}

export const PROFIL_BOLIMLARI = [
  { k: "shaxsiy", nom: "Shaxsiy ma'lumotlar", belgi: IdCard },
  { k: "bronlar", nom: "Bronlarim", belgi: CalendarCheck2 },
  { k: "mashinalar", nom: "Mashinalarim", belgi: Car },
  { k: "karta", nom: "Asosiy karta", belgi: CreditCard },
  { k: "obuna", nom: "Obuna", belgi: Sparkles },
  { k: "bildirishnomalar", nom: "Bildirishnomalar", belgi: Bell },
  { k: "til", nom: "Til", belgi: Globe },
  { k: "yordam", nom: "Yordam", belgi: LifeBuoy },
] as const;

export function ProfilSahifasi({
  profil,
  bronlar,
  statistika,
  bolim,
  panellar,
}: {
  panellar?: { hamkor: boolean; admin: boolean };
  profil: ProfilT;
  bronlar: ProfilBronT[];
  statistika: { jami: number; yakunlangan: number; sharhlar: number };
  bolim?: string;
}) {
  const b = PROFIL_BOLIMLARI.find((x) => x.k === bolim);
  if (!b) return <ProfilMenyu profil={profil} bronlar={bronlar} panellar={panellar} />;

  const asosiy = profil.kartalar.find((k) => k.asosiy);
  return (
    <div className="mx-auto max-w-xl px-4 pt-4 md:pt-8">
      <Link href="/profil" aria-label="Profilga qaytish" className="-ml-2 grid size-10 place-items-center rounded-full hover:bg-sirt">
        <ChevronLeft size={24} />
      </Link>
      <h1 className="mb-6 mt-4 text-[32px] font-medium leading-tight tracking-tight">{b.nom}</h1>
      {b.k === "shaxsiy" && <Shaxsiy profil={profil} statistika={statistika} />}
      {b.k === "bronlar" && <BronlarTarixi bronlar={bronlar} />}
      {b.k === "mashinalar" && <Mashinalar profil={profil} />}
      {b.k === "karta" && <Kartalar profil={profil} key={asosiy?.id ?? "yoq"} />}
      {b.k === "obuna" && <Obuna profil={profil} />}
      {b.k === "bildirishnomalar" && <Bildirishnomalar boshlangich={profil.bildirishnomalar} />}
      {b.k === "til" && <Til />}
      {b.k === "yordam" && <Yordam />}
    </div>
  );
}

/** Profil bosh sahifasi: ism va qisqa bo'limlar ro'yxati */
function ProfilMenyu({ profil, bronlar, panellar }: { profil: ProfilT; bronlar: ProfilBronT[]; panellar?: { hamkor: boolean; admin: boolean } }) {
  const asosiy = profil.kartalar.find((k) => k.asosiy);
  const faol = bronlar.filter((b) => ["KUTILMOQDA", "VAQT_TAKLIF_QILINDI", "TASDIQLANDI", "JARAYONDA"].includes(b.holat)).length;
  const qiymat: Record<string, string> = {
    shaxsiy: "",
    bronlar: faol ? `${faol} ta faol` : `${bronlar.length} ta`,
    mashinalar: profil.mashinalar.length ? `${profil.mashinalar.length} ta` : "",
    karta: asosiy ? `•••• ${asosiy.oxirgi4}` : "ulanmagan",
    obuna: profil.obuna === "PLUS" ? "Plus" : "Oddiy",
    bildirishnomalar: "",
    til: "O'zbekcha",
    yordam: "",
  };
  return (
    <div className="mx-auto max-w-xl px-4 pt-4 md:pt-8">
      <div className="flex justify-end">
        <form action={chiqishAmali}>
          <button aria-label="Chiqish" title="Chiqish" className="-mr-2 grid size-10 place-items-center rounded-full hover:bg-sirt">
            <LogOut size={22} />
          </button>
        </form>
      </div>
      <h1 className="mt-4 text-[34px] font-medium leading-[1.05] tracking-tight">
        {profil.ism || "Ism kiritilmagan"}
        <br />
        <span className="text-xira">{profil.telefon}</span>
      </h1>

      <nav className="mt-10" aria-label="Profil bo'limlari">
        {PROFIL_BOLIMLARI.map((b, i) => (
          <Link
            key={b.k}
            href={`/profil/${b.k}`}
            className={cn("flex items-center gap-4 py-4 transition hover:opacity-70", (i === 5 || i === 7) && "mt-6")}
          >
            <b.belgi size={24} strokeWidth={1.6} className="shrink-0" />
            <span className="min-w-0 flex-1 text-[17px]">{b.nom}</span>
            {qiymat[b.k] && <span className="shrink-0 text-[15px] text-xira">{qiymat[b.k]}</span>}
            <ChevronRight size={20} className="shrink-0 text-xira-2" />
          </Link>
        ))}
      </nav>
      {(panellar?.hamkor || panellar?.admin) && (
        <div className="mt-8 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {panellar.hamkor && (
            <Link href="/hamkor" className={tugma("ikkilamchi", "lg", "w-full")}>
              Hamkor paneli
            </Link>
          )}
          {panellar.admin && (
            <Link href="/admin" className={tugma("ikkilamchi", "lg", "w-full")}>
              Admin paneli
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

function Shaxsiy({ profil, statistika }: { profil: ProfilT; statistika: { jami: number; yakunlangan: number; sharhlar: number } }) {
  const [ism, setIsm] = useState(profil.ism);
  const { kutish, xato, bajar } = useAmal();
  const [saqlandi, setSaqlandi] = useState(false);
  return (
    <div className="space-y-6">
      <label className="block">
        <span className="mb-1.5 block text-sm text-xira">ism</span>
        <div className="flex gap-2">
          <input value={ism} onChange={(e) => (setIsm(e.target.value), setSaqlandi(false))} placeholder="Ismingiz" className={inputKlass} />
          <button disabled={kutish || ism === profil.ism} onClick={() => bajar(() => ismniSaqla(ism), () => setSaqlandi(true))} className={tugma("asosiy")}>
            {kutish ? <Loader2 size={16} className="animate-spin" /> : "Saqlash"}
          </button>
        </div>
        {saqlandi && <span className="mt-1 block text-sm text-yashil">Saqlandi</span>}
        {xato && <span className="mt-1 block text-sm text-qizil">{xato}</span>}
      </label>
      <div>
        <p className="text-sm text-xira">telefon</p>
        <p className="mt-0.5 text-[17px]">{profil.telefon}</p>
        <p className="mt-1 text-sm text-xira-2">Raqam bronlar bilan bog&apos;langan, uni o&apos;zgartirib bo&apos;lmaydi.</p>
      </div>
      <div className="grid grid-cols-3 border-t border-chiziq pt-5 text-sm">
        {[
          { y: "bronlar", q: statistika.jami },
          { y: "xizmat olingan", q: statistika.yakunlangan },
          { y: "sharhlar", q: statistika.sharhlar },
        ].map((x, i) => (
          <div key={x.y} className={cn("min-w-0 px-4 first:pl-0", i > 0 && "border-l border-chiziq")}>
            <p className="text-xira">{x.y}</p>
            <p className="mt-0.5 text-2xl tabular-nums">{x.q}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function BronlarTarixi({ bronlar }: { bronlar: ProfilBronT[] }) {
  if (!bronlar.length) return <p className="text-xira">Hali bron yo&apos;q.</p>;
  return (
    <div className="divide-y divide-chiziq">
      {bronlar.map((b) => {
        const q = sanaQismlar(b.sana);
        return (
          <Link key={b.kod} href={`/bron/${b.kod}`} className="flex items-center gap-4 py-4">
            <span className="w-12 shrink-0">
              <span className="block text-lg leading-none">{q.kun}</span>
              <span className="text-xs text-xira">{q.oy}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate">{b.joyNomi}</span>
              <span className="block truncate text-sm text-xira">
                {b.xizmat} · {b.vaqt}
              </span>
            </span>
            <HolatBelgisi holat={b.holat} className="bg-sirt max-sm:hidden" />
            <ChevronRight size={18} className="shrink-0 text-xira-2" />
          </Link>
        );
      })}
    </div>
  );
}

function Til() {
  return (
    <div className="divide-y divide-chiziq">
      {[
        { nom: "O'zbekcha", faol: true },
        { nom: "Ўзбекча (kirill)", faol: false },
        { nom: "Русский", faol: false },
      ].map((t) => (
        <div key={t.nom} className="flex items-center justify-between py-4">
          <span className={t.faol ? "text-[17px]" : "text-[17px] text-xira"}>{t.nom}</span>
          {t.faol ? <Check size={20} /> : <span className="text-sm text-xira">tez orada</span>}
        </div>
      ))}
    </div>
  );
}

function Yordam() {
  const savollar = [
    { s: "Bron qanday tasdiqlanadi?", j: "«Darhol» belgili joylarda bron shu zahoti tasdiqlanadi. Qolgan joylar 15 daqiqa ichida javob beradi yoki boshqa vaqt taklif qiladi." },
    { s: "Bronni bekor qilsam bo'ladimi?", j: "Ha, bron sahifasidagi «Bronni bekor qilish» orqali. Iltimos, iloji boricha oldindan bekor qiling." },
    { s: "To'lov qanday?", j: "To'lov joyida, xizmatdan keyin ustaxonaning o'ziga qilinadi. Sayt orqali oldindan pul olinmaydi." },
    { s: "Joy kechiksa yoki xizmat yoqmasa?", j: "Bron sahifasidan joyga qo'ng'iroq qiling. Xizmatdan keyin sharh qoldiring: u boshqa haydovchilarga yordam beradi." },
  ];
  return (
    <div>
      <div className="divide-y divide-chiziq">
        {savollar.map((x) => (
          <details key={x.s} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px]">
              {x.s}
              <ChevronRight size={18} className="shrink-0 text-xira-2 transition group-open:rotate-90" />
            </summary>
            <p className="mt-2 text-[15px] leading-relaxed text-xira">{x.j}</p>
          </details>
        ))}
      </div>
      <p className="mt-8 text-sm text-xira">Savol qolsa, joyning o&apos;ziga bron sahifasidan qo&apos;ng&apos;iroq qiling. Test rejimida alohida qo&apos;llab-quvvatlash xizmati yo&apos;q.</p>
    </div>
  );
}

function Mashinalar({ profil }: { profil: ProfilT }) {
  const [ochiq, setOchiq] = useState(false);
  const [model, setModel] = useState("");
  const [raqam, setRaqam] = useState("");
  const { kutish, xato, bajar } = useAmal();
  return (
    <Bolim izoh="Bron qilganda tanlash uchun. Ko'pi bilan 5 ta.">
      <div className="space-y-2">
        {profil.mashinalar.map((m) => (
          <div key={m.id} className="flex items-center gap-3 rounded-2xl bg-sirt px-4 py-3">
            <span className="min-w-0 flex-1 truncate">{m.model}</span>
            {m.raqam && <span className="rounded-md border border-siyoh/80 px-1.5 text-xs tracking-wide">{m.raqam}</span>}
            <button disabled={kutish} onClick={() => bajar(() => mashinaniOchir(m.id))} aria-label="O'chirish" className="text-xira hover:text-qizil">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        {ochiq ? (
          <div className="grid gap-2 sm:grid-cols-[1fr_9rem_auto]">
            <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Chevrolet Cobalt" className={inputKlass} />
            <input value={raqam} onChange={(e) => setRaqam(e.target.value)} placeholder="01 A 123 BC" className={inputKlass} />
            <button
              disabled={kutish}
              onClick={() =>
                bajar(() => mashinaQosh(model, raqam), () => {
                  setOchiq(false);
                  setModel("");
                  setRaqam("");
                })
              }
              className={tugma("asosiy")}
            >
              Qo&apos;shish
            </button>
          </div>
        ) : (
          profil.mashinalar.length < 5 && (
            <button onClick={() => setOchiq(true)} className={tugma("ikkilamchi", "md", "w-full")}>
              <Plus size={16} /> Mashina qo&apos;shish
            </button>
          )
        )}
        {xato && <p className="text-sm text-qizil">{xato}</p>}
      </div>
    </Bolim>
  );
}

function Kartalar({ profil }: { profil: ProfilT }) {
  const [ochiq, setOchiq] = useState(false);
  const [raqam, setRaqam] = useState("");
  const [muddat, setMuddat] = useState("");
  const { kutish, xato, bajar } = useAmal();
  const formatla = (v: string) =>
    v
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(\d{4})(?=\d)/g, "$1 ");
  return (
    <Bolim izoh="Hozircha to'lov joyida. Karta obuna uchun kerak. Test rejimida pul yechilmaydi, faqat oxirgi 4 raqam saqlanadi.">
      <div className="space-y-2">
        {profil.kartalar.map((k) => (
          <div key={k.id} className="flex items-center gap-3 rounded-2xl bg-sirt px-4 py-3">
            <CreditCard size={18} className="shrink-0 text-xira" />
            <span className="min-w-0 flex-1">
              <span className="block">
                {k.turi} •••• {k.oxirgi4}
              </span>
              <span className="text-sm text-xira">
                {k.muddat}
                {k.asosiy && " · asosiy"}
              </span>
            </span>
            {!k.asosiy && (
              <button disabled={kutish} onClick={() => bajar(() => kartaniAsosiy(k.id))} className="text-sm text-xira hover:text-siyoh">
                Asosiy qilish
              </button>
            )}
            <button disabled={kutish} onClick={() => bajar(() => kartaniOchir(k.id))} aria-label="O'chirish" className="text-xira hover:text-qizil">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        {ochiq ? (
          <div className="grid gap-2 sm:grid-cols-[1fr_7rem_auto]">
            <input
              value={raqam}
              onChange={(e) => setRaqam(formatla(e.target.value))}
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="8600 0000 0000 0000"
              className={inputKlass}
            />
            <input
              value={muddat}
              onChange={(e) => {
                const r = e.target.value.replace(/\D/g, "").slice(0, 4);
                setMuddat(r.length > 2 ? `${r.slice(0, 2)}/${r.slice(2)}` : r);
              }}
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="OO/YY"
              className={inputKlass}
            />
            <button
              disabled={kutish}
              onClick={() =>
                bajar(() => kartaQosh(raqam, muddat), () => {
                  setOchiq(false);
                  setRaqam("");
                  setMuddat("");
                })
              }
              className={tugma("asosiy")}
            >
              Ulash
            </button>
          </div>
        ) : (
          profil.kartalar.length < 3 && (
            <button onClick={() => setOchiq(true)} className={tugma("ikkilamchi", "md", "w-full")}>
              <Plus size={16} /> Karta ulash
            </button>
          )
        )}
        {xato && <p className="text-sm text-qizil">{xato}</p>}
      </div>
    </Bolim>
  );
}

function Obuna({ profil }: { profil: ProfilT }) {
  const { kutish, xato, bajar } = useAmal();
  return (
    <Bolim izoh="Test rejimi: obuna faollashadi, lekin pul yechilmaydi.">
      <div className="grid gap-3 sm:grid-cols-2">
        {OBUNA_REJALAR.map((r) => {
          const joriy = profil.obuna === r.kod;
          return (
            <div key={r.kod} className={cn("flex flex-col rounded-karta border p-5", joriy ? "border-siyoh" : "border-transparent bg-sirt")}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[17px]">{r.nom}</p>
                <p className="text-sm text-xira">{r.narx}</p>
              </div>
              <ul className="mt-3 flex-1 space-y-1.5 text-sm text-xira">
                {r.afzalliklar.map((a) => (
                  <li key={a} className="flex gap-2">
                    <Check size={15} className="mt-0.5 shrink-0 text-siyoh" /> {a}
                  </li>
                ))}
              </ul>
              {joriy ? (
                <p className="mt-4 text-sm">
                  Joriy reja{profil.obunaTugash && ` · ${sanaMatn(profil.obunaTugash.slice(0, 10), false)} gacha`}
                </p>
              ) : (
                <button disabled={kutish} onClick={() => bajar(() => obunaniOzgartir(r.kod))} className={tugma(r.kod === "PLUS" ? "asosiy" : "ikkilamchi", "md", "mt-4 w-full")}>
                  {kutish && <Loader2 size={16} className="animate-spin" />}
                  {r.kod === "PLUS" ? "Plus'ga o'tish" : "Oddiy rejaga qaytish"}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {xato && <p className="mt-2 text-sm text-qizil">{xato}</p>}
    </Bolim>
  );
}

function Bildirishnomalar({ boshlangich }: { boshlangich: BildirishnomaT }) {
  const [b, setB] = useState(boshlangich);
  const { xato, bajar } = useAmal();
  const qatorlar: { k: keyof BildirishnomaT; nom: string; izoh: string }[] = [
    { k: "sms", nom: "SMS", izoh: "Bron tasdiqlanganda va o'zgarganda" },
    { k: "telegram", nom: "Telegram", izoh: "Xuddi shu xabarlar Telegram orqali" },
    { k: "eslatma", nom: "Eslatma", izoh: "Bron vaqtidan 1 soat oldin" },
  ];
  return (
    <Bolim>
      <div className="divide-y divide-chiziq rounded-karta bg-sirt px-5">
        {qatorlar.map((q) => (
          <label key={q.k} className="flex cursor-pointer items-center gap-4 py-4">
            <span className="min-w-0 flex-1">
              <span className="block">{q.nom}</span>
              <span className="text-sm text-xira">{q.izoh}</span>
            </span>
            <input
              type="checkbox"
              checked={b[q.k]}
              onChange={(e) => {
                const y = { ...b, [q.k]: e.target.checked };
                setB(y);
                bajar(() => bildirishnomaSaqla(y));
              }}
              className="peer sr-only"
            />
            <span className={cn("relative h-6 w-11 shrink-0 rounded-full transition", b[q.k] ? "bg-siyoh" : "bg-sirt-2")}>
              <span className={cn("absolute top-0.5 size-5 rounded-full bg-white transition-all", b[q.k] ? "left-[22px]" : "left-0.5")} />
            </span>
          </label>
        ))}
      </div>
      {xato && <p className="mt-2 text-sm text-qizil">{xato}</p>}
    </Bolim>
  );
}
