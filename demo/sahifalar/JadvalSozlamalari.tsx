import { CalendarClock, Clock3, Eye, Layers } from "lucide-react";
import { boshVaqtlarniHisobla, joyTop } from "../sorovlar";
import { useOmbor } from "../store";
import { kunJadvali } from "@/lib/bron/vaqtlar";
import { DARAJA_BELGI, DARAJA_NOMI, DARAJA_TAVSIF } from "@/lib/matnlar";
import type { Daraja } from "@/lib/turlar";
import { sanaMatn, sanaQosh, toshkentHozir } from "@/lib/vaqt";
import { Belgi, Karta } from "@/components/ui";
import { cn } from "@/lib/cn";
import { AjratilganVaqtlar, IshVaqtiFormasi, QadamTanlash, Resurslar } from "@/components/jadval/JadvalBoshqaruvi";

/** Hamkor va admin uchun umumiy: ish vaqti, darajaga mos sozlamalar va mijoz ko'radigan vaqtlar */
export function JadvalSozlamalari({ joyId, adminmi }: { joyId: string; adminmi?: boolean }) {
  useOmbor();
  const asl = joyTop(joyId);
  if (!asl) return null;
  const joy = {
    ...asl,
    ishVaqtlari: [...asl.ishVaqtlari].sort((a, b) => a.haftaKuni - b.haftaKuni),
    ajratilganVaqtlar: [...asl.ajratilganVaqtlar].sort((a, b) => a.vaqt.localeCompare(b.vaqt)),
    resurslar: [...asl.resurslar].sort((a, b) => a.nom.localeCompare(b.nom)),
    xizmatlar: asl.xizmatlar.filter((x) => x.faol).sort((a, b) => a.tartib - b.tartib),
  };
  const daraja = joy.bronDarajasi as Daraja;

  // Mijoz ko'radigan vaqtlar: keyingi ish kuni, birinchi xizmat bo'yicha
  const bugun = toshkentHozir().sana;
  let korinish: { sana: string; xizmat: string; vaqtlar: ReturnType<typeof boshVaqtlarniHisobla> } | null = null;
  const xizmat = joy.xizmatlar[0];
  if (xizmat) {
    for (let i = 1; i <= 7; i++) {
      const s = sanaQosh(bugun, i);
      if (kunJadvali(joy, s)) {
        korinish = { sana: s, xizmat: xizmat.nom, vaqtlar: boshVaqtlarniHisobla(joy.id, xizmat.id, s) };
        break;
      }
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_380px] lg:items-start">
      <div className="space-y-4">
        <Karta className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Layers size={18} className="text-xira" />
            <h2 className="font-semibold">Bron darajasi: {DARAJA_NOMI[daraja]}</h2>
            <Belgi rang={daraja === "SOROV" ? "sariq" : "yashil"}>{DARAJA_BELGI[daraja]}</Belgi>
          </div>
          <p className="mt-2 text-sm text-xira">{DARAJA_TAVSIF[daraja]}</p>
          {!adminmi && <p className="mt-2 text-xs text-xira">Darajani o&apos;zgartirish uchun platforma administratoriga murojaat qiling.</p>}
        </Karta>

        <Karta className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Clock3 size={18} className="text-xira" />
            <h2 className="font-semibold">Ish vaqti</h2>
          </div>
          <IshVaqtiFormasi key={joy.id + JSON.stringify(joy.ishVaqtlari)} joyId={joy.id} ishVaqtlari={joy.ishVaqtlari} />
        </Karta>

        {daraja === "AJRATILGAN" && (
          <Karta className="p-5">
            <div className="mb-1 flex items-center gap-2">
              <CalendarClock size={18} className="text-xira" />
              <h2 className="font-semibold">Ajratilgan vaqtlar</h2>
            </div>
            <p className="mb-4 text-sm text-xira">
              Odatda bo&apos;sh turadigan vaqtlarni bir marta belgilang. Ular har ish kuni takrorlanadi, mijoz faqat shularni ko&apos;radi va bron
              darhol tasdiqlanadi.
            </p>
            <AjratilganVaqtlar joyId={joy.id} vaqtlar={joy.ajratilganVaqtlar} />
          </Karta>
        )}

        {daraja === "TOLIQ" && (
          <Karta className="p-5">
            <div className="mb-1 flex items-center gap-2">
              <Layers size={18} className="text-xira" />
              <h2 className="font-semibold">Bokslar va ustalar</h2>
            </div>
            <p className="mb-4 text-sm text-xira">
              Tizim xizmat davomiyligini hisobga olib, har bir boks bo&apos;yicha bo&apos;sh vaqtni o&apos;zi hisoblaydi.
            </p>
            <Resurslar joyId={joy.id} resurslar={joy.resurslar} />
          </Karta>
        )}

        {daraja !== "AJRATILGAN" && (
          <Karta className="p-5">
            <h2 className="mb-3 font-semibold">Vaqt oralig&apos;i</h2>
            <QadamTanlash
              joyId={joy.id}
              qadam={joy.qadamDaqiqa}
              izoh={daraja === "SOROV" ? "mijoz so'rashi mumkin bo'lgan vaqtlar oralig'i" : "boshlanish vaqtlari oralig'i"}
            />
          </Karta>
        )}
      </div>

      <Karta className="p-5 lg:sticky lg:top-6">
        <div className="mb-1 flex items-center gap-2">
          <Eye size={18} className="text-xira" />
          <h2 className="font-semibold">Mijoz nimani ko&apos;radi</h2>
        </div>
        {korinish ? (
          <>
            <p className="mb-4 text-sm text-xira">
              {sanaMatn(korinish.sana)} · {korinish.xizmat}
            </p>
            {korinish.vaqtlar.length ? (
              <div className="grid grid-cols-4 gap-1.5">
                {korinish.vaqtlar.map((v) => (
                  <span
                    key={v.vaqt}
                    className={cn(
                      "rounded-[4px] border py-1.5 text-center text-xs font-medium",
                      v.bosh ? "border-chiziq" : "border-transparent bg-fon text-xira-2",
                    )}
                  >
                    {v.vaqt}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-qizil">Bu kunga bo&apos;sh vaqt yo&apos;q.</p>
            )}
            <p className="mt-3 text-xs text-xira">Kulrang — band. Sozlamani saqlaganingizdan keyin bu yerda darhol yangilanadi.</p>
          </>
        ) : (
          <p className="text-sm text-xira">Faol xizmat yoki ish kuni yo&apos;q.</p>
        )}
      </Karta>
    </div>
  );
}
