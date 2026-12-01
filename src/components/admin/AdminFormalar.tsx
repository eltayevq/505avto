"use client";

import { saqlabYubor } from "@/lib/forma";
import { useActionState, useState, useTransition } from "react";
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  bronHolatiniOrnat,
  bronniOchir,
  bronniTahrirla,
  joyBelgisi,
  joySaqla,
  joyniOchir,
  sharhKorinishi,
  sharhniOchir,
  xizmatniOchir,
  xizmatSaqla,
} from "@/actions/admin";
import type { FormHolat } from "@/actions/bron";
import { inputAsos, inputKlass, labelKlass, textareaKlass, tugma } from "@/components/ui";
import { DARAJA_NOMI, DARAJA_TAVSIF, HOLAT_NOMI, TUR_NOMI } from "@/lib/matnlar";
import { DARAJALAR, HOLATLAR, TUMANLAR, TURLAR } from "@/lib/turlar";
import { davomiylik, narxOraligi } from "@/lib/format";
import { cn } from "@/lib/cn";

function Xabar({ h, okMatn = "Saqlandi" }: { h: FormHolat; okMatn?: string }) {
  if (h.xato) return <p className="text-sm text-qizil">{h.xato}</p>;
  if (h.ok) return <p className="text-sm text-yashil">{okMatn}</p>;
  return null;
}

function Maydon({ label, xato, children, className }: { label: string; xato?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className={labelKlass}>{label}</span>
      {children}
      {xato && <span className="mt-1 block text-xs text-qizil">{xato}</span>}
    </label>
  );
}

// ---------------- Joy ----------------

export interface JoyFormaT {
  id?: string;
  nom: string;
  slug: string;
  tur: string;
  tuman: string;
  manzil: string;
  moljal: string | null;
  telefon: string;
  tavsif: string;
  bronDarajasi: string;
  tekshirilgan: boolean;
  faol: boolean;
  /** Vergul bilan ajratilgan hamkor telefonlari */
  hamkorTelefonlar?: string;
}

export function JoyFormasi({ joy, arizaId }: { joy?: Partial<JoyFormaT>; arizaId?: string }) {
  const [h, amal, kutish] = useActionState<FormHolat, FormData>(joySaqla, {});
  const [daraja, setDaraja] = useState(joy?.bronDarajasi ?? "SOROV");
  const x = h.maydonXatolari ?? {};
  return (
    <form onSubmit={saqlabYubor(amal)} className="space-y-5">
      {joy?.id && <input type="hidden" name="id" value={joy.id} />}
      {arizaId && <input type="hidden" name="arizaId" value={arizaId} />}
      <div className="grid gap-4 md:grid-cols-2">
        <Maydon label="Nomi" xato={x.nom}>
          <input name="nom" defaultValue={joy?.nom} required className={inputKlass} placeholder="Masalan: Toza Moyka" />
        </Maydon>
        <Maydon label="Havola (slug)" xato={x.slug}>
          <input name="slug" defaultValue={joy?.slug} className={inputKlass} placeholder="Bo'sh qoldirsangiz nomidan yasaladi" />
        </Maydon>
        <Maydon label="Turi" xato={x.tur}>
          <select name="tur" defaultValue={joy?.tur ?? "SERVIS"} className={inputKlass}>
            {TURLAR.map((t) => (
              <option key={t} value={t}>
                {TUR_NOMI[t]}
              </option>
            ))}
          </select>
        </Maydon>
        <Maydon label="Tuman" xato={x.tuman}>
          <select name="tuman" defaultValue={joy?.tuman ?? ""} className={inputKlass}>
            <option value="" disabled>
              Tanlang
            </option>
            {TUMANLAR.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Maydon>
        <Maydon label="Manzil" xato={x.manzil}>
          <input name="manzil" defaultValue={joy?.manzil} required className={inputKlass} placeholder="Ko'cha, uy" />
        </Maydon>
        <Maydon label="Mo'ljal (ixtiyoriy)">
          <input name="moljal" defaultValue={joy?.moljal ?? ""} className={inputKlass} placeholder="Metro yoki taniqli joy" />
        </Maydon>
        <Maydon label="Telefon" xato={x.telefon}>
          <input name="telefon" defaultValue={joy?.telefon} required className={inputKlass} placeholder="+998 90 123 45 67" />
        </Maydon>
      </div>
      <Maydon label="Hamkor telefonlari (hamkor paneliga shu raqamlar bilan kiriladi)" xato={x.hamkorTelefonlar}>
        <input
          name="hamkorTelefonlar"
          defaultValue={joy?.hamkorTelefonlar ?? ""}
          className={inputKlass}
          placeholder="+998 90 123 45 67, +998 91 234 56 78"
        />
      </Maydon>
      <Maydon label="Tavsif">
        <textarea name="tavsif" defaultValue={joy?.tavsif} rows={3} className={textareaKlass} placeholder="Joy haqida qisqacha: tajriba, uskunalar, afzalliklar" />
      </Maydon>

      <div>
        <span className={labelKlass}>Bron darajasi</span>
        <div className="grid gap-2 md:grid-cols-3">
          {DARAJALAR.map((d) => (
            <label
              key={d}
              className={cn(
                "cursor-pointer rounded-2xl border p-3 transition",
                daraja === d ? "border-siyoh bg-fon" : "border-chiziq hover:border-siyoh/30",
              )}
            >
              <input type="radio" name="bronDarajasi" value={d} checked={daraja === d} onChange={() => setDaraja(d)} className="sr-only" />
              <span className="block text-sm font-semibold">{DARAJA_NOMI[d]}</span>
              <span className="mt-1 block text-xs text-xira">{DARAJA_TAVSIF[d]}</span>
            </label>
          ))}
        </div>
        {x.bronDarajasi && <span className="mt-1 block text-xs text-qizil">{x.bronDarajasi}</span>}
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" name="faol" defaultChecked={joy?.faol ?? true} className="size-4 accent-siyoh" />
          Faol (saytda ko&apos;rinadi va bron qabul qiladi)
        </label>
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" name="tekshirilgan" defaultChecked={joy?.tekshirilgan ?? false} className="size-4 accent-siyoh" />
          Tekshirilgan (belgi ko&apos;rsatiladi)
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button disabled={kutish} className={tugma("asosiy")}>
          {kutish && <Loader2 size={16} className="animate-spin" />}
          {joy?.id ? "O'zgarishlarni saqlash" : "Joyni yaratish"}
        </button>
        <Xabar h={h} />
      </div>
    </form>
  );
}

export function JoyBelgiTugmasi({ id, maydon, qiymat, nom }: { id: string; maydon: "faol" | "tekshirilgan"; qiymat: boolean; nom: string }) {
  const [kutish, boshla] = useTransition();
  return (
    <button
      disabled={kutish}
      onClick={() => boshla(async () => void (await joyBelgisi(id, maydon, !qiymat)))}
      role="switch"
      aria-checked={qiymat}
      aria-label={nom}
      title={nom}
      className={cn("relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-60", qiymat ? (maydon === "faol" ? "bg-yashil" : "bg-urgu") : "bg-chiziq")}
    >
      <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", qiymat ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

export function OchirishTugmasi({ turi, id, matn }: { turi: "joy" | "bron"; id: string; matn: string }) {
  const [tasdiq, setTasdiq] = useState(false);
  const [kutish, boshla] = useTransition();
  const [xato, setXato] = useState("");
  return (
    <div className="space-y-2">
      {!tasdiq ? (
        <button onClick={() => setTasdiq(true)} className={tugma("xavfli", "sm")}>
          <Trash2 size={14} /> {matn}
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm">Ishonchingiz komilmi? Qaytarib bo&apos;lmaydi.</span>
          <button
            disabled={kutish}
            onClick={() =>
              boshla(async () => {
                const r = turi === "joy" ? await joyniOchir(id) : await bronniOchir(id);
                if (r?.xato) setXato(r.xato);
              })
            }
            className={tugma("xavfli", "sm")}
          >
            {kutish && <Loader2 size={14} className="animate-spin" />} Ha, o&apos;chirish
          </button>
          <button onClick={() => setTasdiq(false)} className={tugma("ikkilamchi", "sm")}>
            Bekor
          </button>
        </div>
      )}
      {xato && <p className="text-sm text-qizil">{xato}</p>}
    </div>
  );
}

// ---------------- Xizmatlar ----------------

interface XizmatT {
  id: string;
  nom: string;
  narxDan: number;
  narxGacha: number | null;
  davomiylik: number;
  faol: boolean;
  bronlar: number;
}

function XizmatQatorFormasi({ joyId, x, yopish }: { joyId: string; x?: XizmatT; yopish: () => void }) {
  const [h, amal, kutish] = useActionState<FormHolat, FormData>(async (p, fd) => {
    const r = await xizmatSaqla(joyId, p, fd);
    if (r.ok) yopish();
    return r;
  }, {});
  return (
    <form onSubmit={saqlabYubor(amal)} className="grid gap-2 rounded-xl bg-fon p-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:items-end">
      {x && <input type="hidden" name="id" value={x.id} />}
      <Maydon label="Xizmat nomi">
        <input name="nom" defaultValue={x?.nom} required className={inputKlass} />
      </Maydon>
      <Maydon label="Narx (dan), so'm">
        <input name="narxDan" type="number" min={0} step={1000} defaultValue={x?.narxDan} required className={inputKlass} />
      </Maydon>
      <Maydon label="Narx (gacha)">
        <input name="narxGacha" type="number" min={0} step={1000} defaultValue={x?.narxGacha ?? ""} placeholder="ixtiyoriy" className={inputKlass} />
      </Maydon>
      <Maydon label="Davomiylik, daq">
        <input name="davomiylik" type="number" min={10} max={2880} step={5} defaultValue={x?.davomiylik ?? 30} required className={inputKlass} />
      </Maydon>
      <div className="flex gap-2">
        <button disabled={kutish} className={tugma("asosiy", "md")}>
          {kutish && <Loader2 size={14} className="animate-spin" />} Saqlash
        </button>
        <button type="button" onClick={yopish} className={tugma("shaffof", "md")}>
          Bekor
        </button>
      </div>
      <div className="md:col-span-5">
        <Xabar h={{ xato: h.xato }} />
      </div>
    </form>
  );
}

export function XizmatlarBoshqaruvi({ joyId, xizmatlar, ochiqQosh }: { joyId: string; xizmatlar: XizmatT[]; ochiqQosh?: boolean }) {
  const [tahrir, setTahrir] = useState<string | null>(ochiqQosh ? "yangi" : null);
  const [kutish, boshla] = useTransition();
  const [xabar, setXabar] = useState("");
  return (
    <div className="space-y-3">
      <div className="divide-y divide-chiziq rounded-2xl border border-chiziq">
        {xizmatlar.map((x) =>
          tahrir === x.id ? (
            <div key={x.id} className="p-2">
              <XizmatQatorFormasi joyId={joyId} x={x} yopish={() => setTahrir(null)} />
            </div>
          ) : (
            <div key={x.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className={cn("font-medium", !x.faol && "text-xira line-through")}>{x.nom}</p>
                <p className="text-xs text-xira">
                  {narxOraligi(x.narxDan, x.narxGacha)} · {davomiylik(x.davomiylik)} · {x.bronlar} ta bron
                  {!x.faol && " · nofaol"}
                </p>
              </div>
              <button onClick={() => setTahrir(x.id)} className="grid size-9 place-items-center rounded-full text-xira hover:bg-fon hover:text-siyoh" aria-label="Tahrirlash">
                <Pencil size={15} />
              </button>
              <button
                disabled={kutish}
                onClick={() =>
                  boshla(async () => {
                    const r = await xizmatniOchir(x.id);
                    setXabar(r.xato ?? "");
                  })
                }
                className="grid size-9 place-items-center rounded-full text-xira hover:bg-qizil-och hover:text-qizil"
                aria-label="O'chirish"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ),
        )}
        {!xizmatlar.length && <p className="px-4 py-4 text-sm text-qizil">Xizmat yo&apos;q — mijozlar bron qila olmaydi. Kamida bitta xizmat qo&apos;shing.</p>}
      </div>
      {xabar && <p className="text-sm text-sariq">{xabar}</p>}
      {tahrir === "yangi" ? (
        <XizmatQatorFormasi joyId={joyId} yopish={() => setTahrir(null)} />
      ) : (
        <button onClick={() => setTahrir("yangi")} className={tugma("ikkilamchi", "sm")}>
          <Plus size={15} /> Xizmat qo&apos;shish
        </button>
      )}
    </div>
  );
}

// ---------------- Bron ----------------

export interface BronFormaT {
  id: string;
  holat: string;
  sana: string;
  vaqt: string;
  mijozIsm: string;
  mijozTelefon: string;
  mashina: string;
  davlatRaqami: string | null;
  izoh: string | null;
}

export function BronTahrirFormasi({ bron }: { bron: BronFormaT }) {
  const [h, amal, kutish] = useActionState<FormHolat, FormData>(bronniTahrirla, {});
  return (
    <form onSubmit={saqlabYubor(amal)} className="space-y-4">
      <input type="hidden" name="id" value={bron.id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Maydon label="Sana">
          <input type="date" name="sana" defaultValue={bron.sana} required className={inputKlass} />
        </Maydon>
        <Maydon label="Vaqt">
          <input type="time" name="vaqt" defaultValue={bron.vaqt} required className={inputKlass} />
        </Maydon>
        <Maydon label="Mijoz ismi">
          <input name="mijozIsm" defaultValue={bron.mijozIsm} required className={inputKlass} />
        </Maydon>
        <Maydon label="Telefon">
          <input name="mijozTelefon" defaultValue={bron.mijozTelefon} required className={inputKlass} />
        </Maydon>
        <Maydon label="Mashina">
          <input name="mashina" defaultValue={bron.mashina} className={inputKlass} />
        </Maydon>
        <Maydon label="Davlat raqami">
          <input name="davlatRaqami" defaultValue={bron.davlatRaqami ?? ""} className={inputKlass} />
        </Maydon>
      </div>
      <Maydon label="Izoh">
        <textarea name="izoh" defaultValue={bron.izoh ?? ""} rows={2} className={textareaKlass} />
      </Maydon>
      <p className="text-xs text-xira">Admin vaqtni o&apos;zgartirganda bandlik tekshirilmaydi — hamkor bilan kelishib o&apos;zgartiring.</p>
      <div className="flex items-center gap-3">
        <button disabled={kutish} className={tugma("asosiy")}>
          {kutish && <Loader2 size={16} className="animate-spin" />} Saqlash
        </button>
        <Xabar h={h} />
      </div>
    </form>
  );
}

export function HolatOrnatish({ bronId, holat }: { bronId: string; holat: string }) {
  const [yangi, setYangi] = useState(holat);
  const [izoh, setIzoh] = useState("");
  const [kutish, boshla] = useTransition();
  const [h, setH] = useState<FormHolat>({});
  return (
    <div className="space-y-3">
      <select value={yangi} onChange={(e) => setYangi(e.target.value)} className={inputKlass}>
        {HOLATLAR.map((x) => (
          <option key={x} value={x}>
            {HOLAT_NOMI[x]}
          </option>
        ))}
      </select>
      <input value={izoh} onChange={(e) => setIzoh(e.target.value)} placeholder="Sabab (tarixga yoziladi)" className={inputKlass} />
      <div className="flex items-center gap-3">
        <button
          disabled={kutish || yangi === holat}
          onClick={() =>
            boshla(async () => {
              const r = await bronHolatiniOrnat(bronId, yangi, izoh);
              setH(r);
              if (r.ok) setIzoh("");
            })
          }
          className={tugma("asosiy", "sm")}
        >
          {kutish && <Loader2 size={14} className="animate-spin" />} Holatni o&apos;rnatish
        </button>
        <Xabar h={h} okMatn="Holat o'zgartirildi" />
      </div>
    </div>
  );
}

// ---------------- Sharh ----------------

export function SharhAmallari({ id, korinadi }: { id: string; korinadi: boolean }) {
  const [kutish, boshla] = useTransition();
  const [tasdiq, setTasdiq] = useState(false);
  return (
    <div className="flex items-center gap-1">
      <button
        disabled={kutish}
        onClick={() => boshla(async () => void (await sharhKorinishi(id, !korinadi)))}
        className={tugma("ikkilamchi", "sm")}
      >
        {korinadi ? <EyeOff size={14} /> : <Eye size={14} />}
        {korinadi ? "Yashirish" : "Ko'rsatish"}
      </button>
      {tasdiq ? (
        <button disabled={kutish} onClick={() => boshla(async () => void (await sharhniOchir(id)))} className={tugma("xavfli", "sm")}>
          Ha, o&apos;chirish
        </button>
      ) : (
        <button onClick={() => setTasdiq(true)} className={cn(inputAsos, "grid size-9 place-items-center rounded-full px-0 text-xira hover:text-qizil")} aria-label="O'chirish">
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}
