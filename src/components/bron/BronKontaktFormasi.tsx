"use client";

import { saqlabYubor } from "@/lib/forma";
import { useActionState, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Loader2 } from "lucide-react";
import { bronYarat, type FormHolat } from "@/actions/bron";
import { inputKlass, labelKlass, textareaKlass, tugma } from "@/components/ui";
import { davomiylik, narxOraligi } from "@/lib/format";
import { sanaMatn } from "@/lib/vaqt";

/** Profili to'ldirilmagan mijoz uchun: kontakt ma'lumotlari va pastda qotib turuvchi «Band qilish» */
export function BronKontaktFormasi({
  joy,
  xizmat,
  sana,
  vaqt,
  boshlangich,
  mijozRolida,
}: {
  joy: { id: string; slug: string; nom: string; manzil: string; tuman: string; darhol: boolean };
  xizmat: { id: string; nom: string; narxDan: number; narxGacha: number | null; davomiylik: number };
  sana: string;
  vaqt: string;
  boshlangich: { ism: string; telefon: string; mashina: string; davlatRaqami: string };
  mijozRolida: boolean;
}) {
  const [holat, amal, yuborilmoqda] = useActionState<FormHolat, FormData>(bronYarat, {});
  const x = holat.maydonXatolari ?? {};
  // Boshqariladigan maydonlar: xato qaytganda kiritilgan ma'lumot o'chib ketmaydi
  const [q, setQ] = useState({ ...boshlangich, izoh: "" });
  const ozgar = (k: keyof typeof q) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setQ({ ...q, [k]: e.target.value });
  return (
    <div className="mx-auto max-w-xl px-4 pb-32 pt-4 md:pt-8">
      <Link href={`/joylar/${joy.slug}#bron`} aria-label="Orqaga" className="-ml-2 grid size-10 place-items-center rounded-full hover:bg-sirt">
        <ChevronLeft size={24} />
      </Link>
      <h1 className="mt-4 text-[32px] font-medium leading-tight tracking-tight">
        Bron qilish
        <br />
        <span className="text-xira">{joy.nom}</span>
      </h1>

      <div className="mt-6 grid grid-cols-2 gap-y-4 text-[15px]">
        <div>
          <p className="text-sm text-xira">vaqt</p>
          <p className="mt-0.5">
            {sanaMatn(sana, false)}, {vaqt}
          </p>
        </div>
        <div className="border-l border-chiziq pl-4">
          <p className="text-sm text-xira">xizmat</p>
          <p className="mt-0.5 truncate">{xizmat.nom}</p>
        </div>
        <div>
          <p className="text-sm text-xira">narx</p>
          <p className="mt-0.5">{narxOraligi(xizmat.narxDan, xizmat.narxGacha)}</p>
        </div>
        <div className="border-l border-chiziq pl-4">
          <p className="text-sm text-xira">davomiyligi</p>
          <p className="mt-0.5">{davomiylik(xizmat.davomiylik)}</p>
        </div>
      </div>

      <form id="bron-forma" onSubmit={saqlabYubor(amal)} className="mt-8 space-y-4 border-t border-chiziq pt-6">
        <input type="hidden" name="joyId" value={joy.id} />
        <input type="hidden" name="xizmatId" value={xizmat.id} />
        <input type="hidden" name="sana" value={sana} />
        <input type="hidden" name="vaqt" value={vaqt} />
        <Maydon label="Ismingiz" xato={x.ism}>
          <input name="ism" required value={q.ism} onChange={ozgar("ism")} autoComplete="name" placeholder="Aziz" className={inputKlass} />
        </Maydon>
        <Maydon label="Telefon" xato={x.telefon}>
          <input name="telefon" required type="tel" inputMode="tel" value={q.telefon} onChange={ozgar("telefon")} autoComplete="tel" placeholder="+998 90 123 45 67" className={inputKlass} />
        </Maydon>
        <div className="grid grid-cols-[1fr_9rem] gap-3">
          <Maydon label="Mashina" xato={x.mashina}>
            <input name="mashina" required value={q.mashina} onChange={ozgar("mashina")} placeholder="Chevrolet Cobalt" className={inputKlass} />
          </Maydon>
          <Maydon label="Davlat raqami" xato={x.davlatRaqami}>
            <input name="davlatRaqami" required value={q.davlatRaqami} onChange={ozgar("davlatRaqami")} placeholder="01 A 123 BC" autoCapitalize="characters" className={inputKlass} />
          </Maydon>
        </div>
        <Maydon label="Izoh (ixtiyoriy)" xato={x.izoh}>
          <textarea name="izoh" value={q.izoh} onChange={ozgar("izoh")} rows={2} maxLength={300} placeholder="Masalan: motor taqillayapti" className={textareaKlass} />
        </Maydon>
        <p className="text-sm text-xira">
          Ma&apos;lumotlar profilingizga saqlanadi — keyingi bron bir bosishda bo&apos;ladi. To&apos;lov joyida, xizmatdan keyin. Bron qilish orqali{" "}
          <Link href="/shartlar" className="underline">shartlar</Link> va <Link href="/maxfiylik" className="underline">maxfiylik siyosati</Link>ga rozilik bildirasiz.
        </p>
        {holat.xato && <p className="rounded-xl bg-qizil-och p-3 text-sm text-qizil">{holat.xato}</p>}
      </form>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-chiziq bg-fon/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px]">
              {sanaMatn(sana, false)}, {vaqt}
            </p>
            <p className="truncate text-sm text-xira">{joy.darhol ? "darhol tasdiqlanadi" : "15 daqiqada tasdiqlanadi"}</p>
          </div>
          {mijozRolida ? (
            <button form="bron-forma" disabled={yuborilmoqda} className={tugma("asosiy", "lg", "px-8")}>
              {yuborilmoqda && <Loader2 size={18} className="animate-spin" />}
              {joy.darhol ? "Band qilish" : "So'rov yuborish"}
            </button>
          ) : (
            <p className="max-w-[45%] text-right text-sm text-xira">Test panelida «Mijoz» rolini tanlang</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Maydon({ label, xato, children }: { label: string; xato?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className={labelKlass}>{label}</span>
      {children}
      {xato && <span className="mt-1 block text-xs text-qizil">{xato}</span>}
    </label>
  );
}
