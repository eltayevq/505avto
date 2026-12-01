"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { saqlabYubor } from "@/lib/forma";
import { arizaYubor, type ArizaHolat } from "@/actions/ariza";
import { inputKlass, labelKlass, textareaKlass, tugma } from "@/components/ui";
import { TUR_NOMI } from "@/lib/matnlar";
import { TUMANLAR, TURLAR } from "@/lib/turlar";

const BOSH = { joyNomi: "", tur: "SERVIS", tuman: "", manzil: "", ism: "", telefon: "", izoh: "" };

export function ArizaFormasi() {
  const [h, amal, kutish] = useActionState<ArizaHolat, FormData>(arizaYubor, {});
  const [q, setQ] = useState(BOSH);
  const x = h.maydonXatolari ?? {};
  const ozgar = (k: keyof typeof BOSH) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setQ({ ...q, [k]: e.target.value });

  if (h.ok) {
    return (
      <div className="rounded-karta bg-sirt p-6">
        <CheckCircle2 size={28} className="text-yashil" />
        <p className="mt-4 text-xl font-medium">Ariza qabul qilindi</p>
        <p className="mt-1 text-[15px] text-xira">
          1 ish kuni ichida {q.telefon} raqamiga qo&apos;ng&apos;iroq qilamiz: joyingizni tekshirib, profil va jadvalni birga sozlaymiz.
        </p>
        <Link href="/" className={tugma("ikkilamchi", "md", "mt-6")}>
          Bosh sahifaga
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={saqlabYubor(amal)} className="space-y-4">
      <Maydon label="Joy nomi" xato={x.joyNomi}>
        <input name="joyNomi" required value={q.joyNomi} onChange={ozgar("joyNomi")} placeholder="Masalan: Usta Bahodir Servis" className={inputKlass} />
      </Maydon>
      <div className="grid grid-cols-2 gap-3">
        <Maydon label="Turi" xato={x.tur}>
          <select name="tur" value={q.tur} onChange={ozgar("tur")} className={inputKlass}>
            {TURLAR.map((t) => (
              <option key={t} value={t}>
                {TUR_NOMI[t]}
              </option>
            ))}
          </select>
        </Maydon>
        <Maydon label="Tuman" xato={x.tuman}>
          <select name="tuman" required value={q.tuman} onChange={ozgar("tuman")} className={inputKlass}>
            <option value="">Tanlang</option>
            {TUMANLAR.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Maydon>
      </div>
      <Maydon label="Manzil" xato={x.manzil}>
        <input name="manzil" required value={q.manzil} onChange={ozgar("manzil")} placeholder="Ko'cha, uy, mo'ljal" className={inputKlass} />
      </Maydon>
      <div className="grid grid-cols-2 gap-3">
        <Maydon label="Ismingiz" xato={x.ism}>
          <input name="ism" required value={q.ism} onChange={ozgar("ism")} autoComplete="name" className={inputKlass} />
        </Maydon>
        <Maydon label="Telefon" xato={x.telefon}>
          <input name="telefon" required type="tel" inputMode="tel" value={q.telefon} onChange={ozgar("telefon")} placeholder="+998 90 123 45 67" className={inputKlass} />
        </Maydon>
      </div>
      <Maydon label="Izoh (ixtiyoriy)">
        <textarea name="izoh" rows={3} maxLength={500} value={q.izoh} onChange={ozgar("izoh")} placeholder="Nechta boks yoki usta bor, qaysi xizmatlar, ish vaqti" className={textareaKlass} />
      </Maydon>
      {h.xato && <p className="rounded-xl bg-qizil-och p-3 text-sm text-qizil">{h.xato}</p>}
      <button disabled={kutish} className={tugma("asosiy", "lg", "w-full")}>
        {kutish && <Loader2 size={18} className="animate-spin" />} Ariza yuborish
      </button>
      <p className="text-center text-xs text-xira">
        Yuborish orqali <Link href="/shartlar" className="underline">foydalanish shartlari</Link> va{" "}
        <Link href="/maxfiylik" className="underline">maxfiylik siyosati</Link>ga rozilik bildirasiz.
      </p>
    </form>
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
