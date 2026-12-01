import Link from "next/link";
import { MapPin, MessageSquareText, Wrench } from "lucide-react";
import { Belgi, HolatBelgisi, Karta } from "@/components/ui";
import { sanaQismlar } from "@/lib/vaqt";

export function BronKartasi({
  bron,
}: {
  bron: {
    kod: string;
    sana: string;
    vaqt: string;
    tugashVaqti: string;
    holat: string;
    joy: { nom: string; tuman: string };
    xizmat: { nom: string };
    sharh?: { id: string } | null;
  };
}) {
  const q = sanaQismlar(bron.sana);
  return (
    <Link href={`/bron/${bron.kod}`} className="block">
      <Karta className="p-4 transition hover:shadow-suzuvchi">
        <div className="flex items-center justify-between gap-3">
          <p className="text-lg font-semibold">
            {q.kun} {q.oy}
            <span className="ml-2 text-sm font-normal text-xira">{q.haftaToliq}</span>
          </p>
          <span className="text-sm text-xira">
            {bron.vaqt} – {bron.tugashVaqti}
          </span>
        </div>
        <div className="my-3 h-px bg-chiziq" />
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-medium">{bron.joy.nom}</p>
            <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-xira">
              <Wrench size={13} /> {bron.xizmat.nom}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-xira">
              <MapPin size={13} /> {bron.joy.tuman}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <HolatBelgisi holat={bron.holat} />
            {bron.holat === "YAKUNLANDI" && !bron.sharh && (
              <Belgi rang="sariq">
                <MessageSquareText size={12} /> Sharh qoldiring
              </Belgi>
            )}
          </div>
        </div>
        <p className="mt-3"><span className="raqam rounded-[3px] border border-siyoh px-1.5 py-0.5 text-xs">{bron.kod}</span></p>
      </Karta>
    </Link>
  );
}
