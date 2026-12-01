"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ChevronLeft, Loader2, MessageSquareText } from "lucide-react";
import { saqlabYubor } from "@/lib/forma";
import { kodniTasdiqla, kodSora, type KirishHolat } from "@/actions/kirish";
import { inputKlass, tugma } from "@/components/ui";

export function KirishFormasi({ qayerga, sabab }: { qayerga: string; sabab?: string }) {
  const [soraHolat, sora, soralmoqda] = useActionState<KirishHolat, FormData>(kodSora, { bosqich: "telefon" });
  const [telefon, setTelefon] = useState("");
  // "Raqamni o'zgartirish" bosilgan yuborish — shu yuborish uchun kod bosqichi yopiladi
  const [yopilgan, setYopilgan] = useState<number | undefined>(undefined);
  const kodBosqichi = soraHolat.bosqich === "kod" && !!soraHolat.yuborildi && soraHolat.yuborildi !== yopilgan;

  if (!kodBosqichi) {
    return (
      <form onSubmit={saqlabYubor(sora)} className="space-y-4">
        {sabab && <p className="rounded-xl bg-sirt p-3 text-[15px] text-xira">{sabab}</p>}
        <label className="block">
          <span className="mb-1.5 block text-sm text-xira">Telefon raqami</span>
          <input
            name="telefon"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            autoFocus
            value={telefon}
            onChange={(e) => setTelefon(e.target.value)}
            placeholder="+998 90 123 45 67"
            className={`${inputKlass} h-12 text-[17px]`}
          />
        </label>
        {soraHolat.bosqich !== "kod" && soraHolat.xato && <p className="text-sm text-qizil">{soraHolat.xato}</p>}
        <button disabled={soralmoqda} className={tugma("asosiy", "lg", "w-full")}>
          {soralmoqda && <Loader2 size={18} className="animate-spin" />} Kod olish
        </button>
        <p className="text-center text-xs text-xira">Raqamingizga 6 xonali kod yuboriladi. Parol kerak emas.</p>
      </form>
    );
  }

  return (
    <KodBosqichi
      key={soraHolat.yuborildi}
      telefon={soraHolat.telefon ?? telefon}
      qayerga={qayerga}
      testKod={soraHolat.testKod}
      yuborildi={soraHolat.yuborildi!}
      qaytaXato={soraHolat.xato}
      sora={sora}
      soralmoqda={soralmoqda}
      orqaga={() => setYopilgan(soraHolat.yuborildi)}
    />
  );
}

function KodBosqichi({
  telefon,
  qayerga,
  testKod,
  yuborildi,
  qaytaXato,
  sora,
  soralmoqda,
  orqaga,
}: {
  telefon: string;
  qayerga: string;
  testKod?: string;
  yuborildi: number;
  qaytaXato?: string;
  sora: (fd: FormData) => void;
  soralmoqda: boolean;
  orqaga: () => void;
}) {
  const [holat, tasdiqla, tekshirilmoqda] = useActionState<KirishHolat, FormData>(kodniTasdiqla, {});
  const [kod, setKod] = useState("");
  const [hozir, setHozir] = useState(yuborildi);
  const formRef = useRef<HTMLFormElement>(null);
  const qayta = Math.max(0, 60 - Math.floor((hozir - yuborildi) / 1000));

  useEffect(() => {
    const t = setInterval(() => setHozir(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const ozgar = (v: string) => {
    const toza = v.replace(/\D/g, "").slice(0, 6);
    setKod(toza);
    // 6 raqam kiritilishi bilan avtomatik tasdiqlash
    if (toza.length === 6 && !tekshirilmoqda) setTimeout(() => formRef.current?.requestSubmit(), 0);
  };

  return (
    <div className="space-y-4">
      <button type="button" onClick={orqaga} className="-ml-1 inline-flex items-center gap-1 text-sm text-xira hover:text-siyoh">
        <ChevronLeft size={16} /> Raqamni o&apos;zgartirish
      </button>
      <p className="text-[15px] text-xira">
        <span className="text-siyoh">{telefon}</span> raqamiga kod yuborildi
      </p>
      {testKod && (
        <p className="flex items-start gap-2 rounded-xl bg-sariq-och p-3 text-sm text-siyoh">
          <MessageSquareText size={16} className="mt-0.5 shrink-0" />
          <span>
            Test rejimi: SMS xizmati hali ulanmagan. Kodingiz: <b className="font-mono tracking-widest">{testKod}</b>
          </span>
        </p>
      )}
      <form ref={formRef} onSubmit={saqlabYubor(tasdiqla)} className="space-y-4">
        <input type="hidden" name="telefon" value={telefon} />
        <input type="hidden" name="qayerga" value={qayerga} />
        <input
          name="kod"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          autoFocus
          value={kod}
          onChange={(e) => ozgar(e.target.value)}
          placeholder="••••••"
          aria-label="SMS kod"
          className={`${inputKlass} h-14 text-center font-mono text-2xl tracking-[0.5em]`}
        />
        {(holat.xato || qaytaXato) && <p className="text-sm text-qizil">{holat.xato || qaytaXato}</p>}
        <button disabled={tekshirilmoqda || kod.length !== 6} className={tugma("asosiy", "lg", "w-full")}>
          {tekshirilmoqda && <Loader2 size={18} className="animate-spin" />} Kirish
        </button>
      </form>
      <form onSubmit={saqlabYubor(sora)}>
        <input type="hidden" name="telefon" value={telefon} />
        <input type="hidden" name="bosqich" value="kod" />
        <button disabled={qayta > 0 || soralmoqda} className="w-full py-2 text-sm text-xira enabled:hover:text-siyoh disabled:opacity-60">
          {qayta > 0 ? `Kodni qayta yuborish — ${qayta} s` : "Kodni qayta yuborish"}
        </button>
      </form>
    </div>
  );
}
