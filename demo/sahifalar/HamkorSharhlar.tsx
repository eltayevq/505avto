import { MessageSquareText } from "lucide-react";
import { useFoydalanuvchi } from "../foydalanuvchi";
import { reytinglar, toliq } from "../sorovlar";
import { useOmbor } from "../store";
import { Belgi, BoshHolat, Karta, Yulduzlar } from "@/components/ui";
import { SharhJavobi } from "@/components/hamkor/SharhJavobi";
import { lahzaMatn } from "@/lib/vaqt";

export function HamkorSharhlar() {
  const o = useOmbor();
  const f = useFoydalanuvchi();
  const joyId = f.hamkorJoyId!;
  const sharhlar = o.sharhlar
    .filter((s) => s.joyId === joyId)
    .sort((a, b) => +b.yaratilgan - +a.yaratilgan)
    .map((s) => {
      const b = o.bronlar.find((x) => x.id === s.bronId);
      return { ...s, bron: { xizmat: b ? toliq(b).xizmat : { nom: "" } } };
    });
  const rey = reytinglar();
  const r = rey.get(joyId);
  const javobsiz = sharhlar.filter((s) => !s.hamkorJavobi).length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Sharhlar</h1>
        {r?.ortacha != null && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-2xl font-semibold">{r.ortacha.toFixed(1)}</span>
            <Yulduzlar baho={r.ortacha} />
            <span className="text-xira">· {r.soni} ta · {javobsiz} tasi javobsiz</span>
          </div>
        )}
      </div>
      <div className="mt-5 space-y-3">
        {sharhlar.length === 0 && <BoshHolat belgi={<MessageSquareText size={32} />} sarlavha="Hali sharh yo'q" />}
        {sharhlar.map((s) => (
          <Karta key={s.id} className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <p className="font-medium">{s.mijozIsm}</p>
                <span className="text-xs text-xira">· {s.bron.xizmat.nom} · {lahzaMatn(s.yaratilgan)}</span>
              </div>
              <div className="flex items-center gap-2">
                {!s.korinadi && <Belgi rang="qizil">Admin yashirgan</Belgi>}
                <Yulduzlar baho={s.baho} />
              </div>
            </div>
            <p className="mt-2 text-sm leading-relaxed">{s.matn}</p>
            <SharhJavobi sharhId={s.id} javob={s.hamkorJavobi} />
          </Karta>
        ))}
      </div>
    </div>
  );
}
