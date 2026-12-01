"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Check, ChevronRight, CreditCard, Loader2, LogOut, Pencil, Plus, Trash2 } from "lucide-react";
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
import { mijozTelefoniniUnut } from "@/actions/rol";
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

function Bolim({ nom, izoh, children }: { nom: string; izoh?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-chiziq pt-6">
      <p className="text-sm text-xira">{nom}</p>
      {izoh && <p className="mt-0.5 text-sm text-xira-2">{izoh}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function ProfilSahifasi({
  profil,
  bronlar,
  statistika,
}: {
  profil: ProfilT;
  bronlar: ProfilBronT[];
  statistika: { jami: number; yakunlangan: number; sharhlar: number };
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 md:pt-10">
      <Sarlavha profil={profil} />

      <div className="mt-8 grid grid-cols-3 text-sm">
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

      <div className="mt-8 space-y-8">
        <Bolim nom="bronlar tarixi">
          {bronlar.length ? (
            <div className="divide-y divide-chiziq rounded-karta bg-sirt px-5">
              {bronlar.slice(0, 5).map((b) => {
                const q = sanaQismlar(b.sana);
                return (
                  <Link key={b.kod} href={`/bron/${b.kod}`} className="flex items-center gap-4 py-4">
                    <span className="w-14 shrink-0">
                      <span className="block text-lg leading-none">{q.kun}</span>
                      <span className="text-xs text-xira">{q.oy}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{b.joyNomi}</span>
                      <span className="block truncate text-sm text-xira">
                        {b.xizmat} · {b.vaqt}
                      </span>
                    </span>
                    <HolatBelgisi holat={b.holat} className="max-sm:hidden" />
                    <ChevronRight size={18} className="shrink-0 text-xira-2" />
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="rounded-karta bg-sirt p-5 text-sm text-xira">Hali bron yo&apos;q.</p>
          )}
          {bronlar.length > 5 && (
            <Link href="/mening-bronlarim?tab=otgan" className="mt-3 inline-flex items-center gap-1 text-sm">
              Barcha bronlar ({bronlar.length}) <ChevronRight size={16} />
            </Link>
          )}
        </Bolim>

        <Mashinalar profil={profil} />
        <Kartalar profil={profil} />
        <Obuna profil={profil} />
        <Bildirishnomalar boshlangich={profil.bildirishnomalar} />

        <section className="border-t border-chiziq pt-6">
          <form action={mijozTelefoniniUnut}>
            <button className="inline-flex items-center gap-2 text-sm text-xira hover:text-siyoh">
              <LogOut size={16} /> Boshqa raqam bilan kirish
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

function Sarlavha({ profil }: { profil: ProfilT }) {
  const [tahrir, setTahrir] = useState(false);
  const [ism, setIsm] = useState(profil.ism);
  const { kutish, xato, bajar } = useAmal();
  return (
    <div>
      {tahrir ? (
        <div className="flex gap-2">
          <input value={ism} onChange={(e) => setIsm(e.target.value)} autoFocus placeholder="Ismingiz" className={inputKlass} />
          <button disabled={kutish} onClick={() => bajar(() => ismniSaqla(ism), () => setTahrir(false))} className={tugma("asosiy")}>
            {kutish ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
          </button>
        </div>
      ) : (
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-[34px] font-medium leading-[1.05] tracking-tight md:text-5xl">
            {profil.ism || "Ism kiritilmagan"}
            <br />
            <span className="text-xira">{profil.telefon}</span>
          </h1>
          <button onClick={() => setTahrir(true)} aria-label="Ismni o'zgartirish" className="mt-1 grid size-10 shrink-0 place-items-center rounded-full bg-sirt">
            <Pencil size={16} />
          </button>
        </div>
      )}
      {profil.obuna === "PLUS" && <p className="mt-3 text-sm">Plus obunachi</p>}
      {xato && <p className="mt-2 text-sm text-qizil">{xato}</p>}
    </div>
  );
}

function Mashinalar({ profil }: { profil: ProfilT }) {
  const [ochiq, setOchiq] = useState(false);
  const [model, setModel] = useState("");
  const [raqam, setRaqam] = useState("");
  const { kutish, xato, bajar } = useAmal();
  return (
    <Bolim nom="mashinalarim" izoh="Bron qilganda tanlash uchun">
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
    <Bolim nom="to'lov kartalari" izoh="Hozircha to'lov joyida. Karta obuna uchun kerak. Test rejimida pul yechilmaydi, faqat oxirgi 4 raqam saqlanadi.">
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
    <Bolim nom="obuna" izoh="Test rejimi: obuna faollashadi, lekin pul yechilmaydi.">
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
    <Bolim nom="bildirishnomalar">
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
