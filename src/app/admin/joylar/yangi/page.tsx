import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { Karta } from "@/components/ui";
import { JoyFormasi } from "@/components/admin/AdminFormalar";

export const metadata = { title: "Yangi joy" };

export default async function YangiJoy({ searchParams }: { searchParams: Promise<{ ariza?: string }> }) {
  const { ariza: arizaId } = await searchParams;
  const ariza = arizaId ? await db.hamkorAriza.findUnique({ where: { id: arizaId } }) : null;
  return (
    <div className="max-w-4xl space-y-5">
      <Link href={ariza ? "/admin/arizalar" : "/admin/joylar"} className="inline-flex items-center gap-1.5 text-sm text-xira hover:text-siyoh">
        <ArrowLeft size={16} /> {ariza ? "Arizalar" : "Joylar"}
      </Link>
      <h1 className="text-3xl font-medium tracking-tight">Yangi joy qo&apos;shish</h1>
      {ariza && (
        <p className="rounded-xl bg-sirt p-3 text-sm text-xira">
          {ariza.ism} arizasi asosida to&apos;ldirildi. Saqlangach ariza «Platformaga qo&apos;shildi» holatiga o&apos;tadi.
        </p>
      )}
      <Karta className="p-5">
        <JoyFormasi
          arizaId={ariza?.id}
          joy={
            ariza
              ? { nom: ariza.joyNomi, tur: ariza.tur, tuman: ariza.tuman, manzil: ariza.manzil, telefon: ariza.telefon, hamkorTelefonlar: ariza.telefon, tavsif: ariza.izoh ?? "", faol: true }
              : undefined
          }
        />
      </Karta>
      <p className="text-sm text-xira">Saqlangandan keyin xizmatlar va ish jadvalini qo&apos;shasiz. Standart jadval: Du–Sh, 09:00–19:00.</p>
    </div>
  );
}
