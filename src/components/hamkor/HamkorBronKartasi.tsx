"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { AlertTriangle, CalendarClock, Car, Check, CheckCheck, Loader2, MessageSquare, Phone, Play, UserX, X } from "lucide-react";
import {
  bronHolatiniYangila,
  sorovniQabulQil,
  sorovniRadEt,
  vaqtTaklifQil,
} from "@/actions/hamkor";
import type { FormHolat } from "@/actions/bron";
import { HolatBelgisi, inputKlass, Karta, tugma } from "@/components/ui";
import { Taymer } from "@/components/bron/kichik";
import { cn } from "@/lib/cn";
import { davomiylik } from "@/lib/format";
import { nisbiySana, sanaMatn } from "@/lib/vaqt";
import type { Holat } from "@/lib/turlar";

export interface HamkorBronT {
  id: string;
  kod: string;
  sana: string;
  vaqt: string;
  tugashVaqti: string;
  holat: string;
  darhol: boolean;
  mijozIsm: string;
  mijozTelefon: string;
  mashina: string;
  davlatRaqami: string | null;
  izoh: string | null;
  taklifSana: string | null;
  taklifVaqt: string | null;
  hamkorIzohi: string | null;
  javobMuddati: string | null;
  kechikkan: boolean;
  xizmat: { nom: string; davomiylik: number };
  resurs: { nom: string } | null;
  joyNomi?: string;
}

const RAD_SABABLARI = ["Bu vaqtda band", "Usta yo'q", "Ehtiyot qism yo'q", "Bu xizmatni qilmaymiz"];

export function HamkorBronKartasi({ bron, ixcham, bugun }: { bron: HamkorBronT; ixcham?: boolean; bugun: string }) {
  const [kutish, boshla] = useTransition();
  const [xato, setXato] = useState("");
  const [rejim, setRejim] = useState<"" | "rad" | "taklif" | "bekor">("");
  const [sabab, setSabab] = useState("");
  const [tSana, setTSana] = useState(bron.sana);
  const [tVaqt, setTVaqt] = useState("");
  const holat = bron.holat as Holat;

  const bajar = (fn: () => Promise<FormHolat>) =>
    boshla(async () => {
      const r = await fn();
      if (r.xato) setXato(r.xato);
      else {
        setXato("");
        setRejim("");
      }
    });

  return (
    <Karta
      className={cn(
        "p-4",
        holat === "KUTILMOQDA" && (bron.kechikkan ? "ring-2 ring-qizil/30" : "ring-2 ring-sariq/30"),
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-fon px-3 py-2 text-center">
            <p className="text-lg font-semibold leading-none">{bron.vaqt}</p>
            <p className="mt-1 text-[11px] text-xira">{nisbiySana(bron.sana, bugun)}</p>
          </div>
          <div className="min-w-0">
            <p className="font-semibold">{bron.xizmat.nom}</p>
            <p className="text-sm text-xira">
              {bron.vaqt}–{bron.tugashVaqti} · {davomiylik(bron.xizmat.davomiylik)}
              {bron.resurs && ` · ${bron.resurs.nom}`}
            </p>
            {bron.joyNomi && <p className="text-xs text-xira">{bron.joyNomi}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {holat === "KUTILMOQDA" &&
            (bron.kechikkan ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-qizil-och px-2.5 py-0.5 text-xs font-medium text-qizil">
                <AlertTriangle size={12} /> Javob kechikdi
              </span>
            ) : (
              bron.javobMuddati && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sariq-och px-2.5 py-0.5 text-xs font-medium text-sariq">
                  Javob uchun <Taymer gacha={bron.javobMuddati} className="font-mono tabular-nums" />
                </span>
              )
            ))}
          <HolatBelgisi holat={holat} />
        </div>
      </div>

      {!ixcham && (
        <div className="mt-3 grid gap-x-6 gap-y-1.5 rounded-xl bg-fon/70 p-3 text-sm sm:grid-cols-2">
          <p className="flex items-center gap-2">
            <span className="font-medium">{bron.mijozIsm}</span>
            <a href={`tel:${bron.mijozTelefon.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 text-urgu">
              <Phone size={13} /> {bron.mijozTelefon}
            </a>
          </p>
          <p className="flex items-center gap-2 text-xira">
            <Car size={14} /> {bron.mashina}
            {bron.davlatRaqami && <span className="rounded border border-chiziq bg-sirt px-1.5 text-xs text-siyoh">{bron.davlatRaqami}</span>}
          </p>
          {bron.izoh && (
            <p className="flex items-start gap-2 text-xira sm:col-span-2">
              <MessageSquare size={14} className="mt-0.5 shrink-0" /> {bron.izoh}
            </p>
          )}
        </div>
      )}

      {holat === "VAQT_TAKLIF_QILINDI" && bron.taklifSana && (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-binafsha-och p-3 text-sm text-binafsha">
          <CalendarClock size={15} /> Siz taklif qildingiz: {sanaMatn(bron.taklifSana)}, {bron.taklifVaqt}. Mijoz javobi
          kutilmoqda.
        </p>
      )}

      {/* Amallar */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {holat === "KUTILMOQDA" && (
          <>
            <button disabled={kutish} onClick={() => bajar(() => sorovniQabulQil(bron.id))} className={tugma("yashil", "sm")}>
              <Check size={15} /> Qabul
            </button>
            <button disabled={kutish} onClick={() => setRejim(rejim === "taklif" ? "" : "taklif")} className={tugma("ikkilamchi", "sm")}>
              <CalendarClock size={15} /> Boshqa vaqt taklif qilish
            </button>
            <button disabled={kutish} onClick={() => setRejim(rejim === "rad" ? "" : "rad")} className={tugma("xavfli", "sm")}>
              <X size={15} /> Rad
            </button>
          </>
        )}
        {holat === "TASDIQLANDI" && bron.sana > bugun && (
          <>
            <span className="text-sm text-xira">Bron kuni &quot;Mijoz keldi&quot; tugmasi chiqadi</span>
            <button disabled={kutish} onClick={() => setRejim(rejim === "bekor" ? "" : "bekor")} className={tugma("shaffof", "sm")}>
              Bekor qilish
            </button>
          </>
        )}
        {holat === "TASDIQLANDI" && bron.sana <= bugun && (
          <>
            <button disabled={kutish} onClick={() => bajar(() => bronHolatiniYangila(bron.id, "JARAYONDA"))} className={tugma("asosiy", "sm")}>
              <Play size={14} /> Mijoz keldi
            </button>
            <button disabled={kutish} onClick={() => bajar(() => bronHolatiniYangila(bron.id, "YAKUNLANDI"))} className={tugma("ikkilamchi", "sm")}>
              <CheckCheck size={15} /> Yakunlandi
            </button>
            <button disabled={kutish} onClick={() => bajar(() => bronHolatiniYangila(bron.id, "KELMADI"))} className={tugma("ikkilamchi", "sm")}>
              <UserX size={15} /> Kelmadi
            </button>
            <button disabled={kutish} onClick={() => setRejim(rejim === "bekor" ? "" : "bekor")} className={tugma("shaffof", "sm")}>
              Bekor qilish
            </button>
          </>
        )}
        {holat === "JARAYONDA" && (
          <button disabled={kutish} onClick={() => bajar(() => bronHolatiniYangila(bron.id, "YAKUNLANDI"))} className={tugma("yashil", "sm")}>
            <CheckCheck size={15} /> Xizmat yakunlandi
          </button>
        )}
        {kutish && <Loader2 size={16} className="animate-spin text-xira" />}
        <Link href={`/bron/${bron.kod}`} className="ml-auto text-xs text-xira hover:text-siyoh">
          {bron.kod}
        </Link>
      </div>

      {rejim === "rad" && (
        <div className="mt-3 space-y-2 rounded-xl border border-chiziq p-3">
          <p className="text-sm font-medium">Rad etish sababi (mijoz ko&apos;radi)</p>
          <div className="flex flex-wrap gap-1.5">
            {RAD_SABABLARI.map((s) => (
              <button key={s} type="button" onClick={() => setSabab(s)} className={cn("rounded-full border px-3 py-1 text-xs", sabab === s ? "border-siyoh bg-siyoh text-white" : "border-chiziq")}>
                {s}
              </button>
            ))}
          </div>
          <input value={sabab} onChange={(e) => setSabab(e.target.value)} placeholder="Yoki o'zingiz yozing" className={inputKlass} />
          <button disabled={kutish} onClick={() => bajar(() => sorovniRadEt(bron.id, sabab))} className={tugma("xavfli", "sm")}>
            Rad etish
          </button>
        </div>
      )}

      {rejim === "taklif" && (
        <div className="mt-3 space-y-2 rounded-xl border border-chiziq p-3">
          <p className="text-sm font-medium">Qaysi vaqtda qabul qila olasiz?</p>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={tSana} min={bugun} onChange={(e) => setTSana(e.target.value)} className={inputKlass} />
            <input type="time" value={tVaqt} step={900} onChange={(e) => setTVaqt(e.target.value)} className={inputKlass} />
          </div>
          <input value={sabab} onChange={(e) => setSabab(e.target.value)} placeholder="Izoh (ixtiyoriy): masalan, usta 16:00 dan keyin bo'sh" className={inputKlass} />
          <button disabled={kutish || !tVaqt} onClick={() => bajar(() => vaqtTaklifQil(bron.id, tSana, tVaqt, sabab))} className={tugma("asosiy", "sm")}>
            Taklifni yuborish
          </button>
        </div>
      )}

      {rejim === "bekor" && (
        <div className="mt-3 space-y-2 rounded-xl border border-chiziq p-3">
          <p className="text-sm font-medium">Nega bekor qilinmoqda? (mijoz ko&apos;radi)</p>
          <input value={sabab} onChange={(e) => setSabab(e.target.value)} placeholder="Masalan: uskuna buzildi" className={inputKlass} />
          <button disabled={kutish} onClick={() => bajar(() => bronHolatiniYangila(bron.id, "BEKOR_QILINDI", sabab))} className={tugma("xavfli", "sm")}>
            Bronni bekor qilish
          </button>
        </div>
      )}

      {xato && <p className="mt-2 text-sm text-qizil">{xato}</p>}
    </Karta>
  );
}
