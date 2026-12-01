import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Karta } from "@/components/ui";
import { JoyFormasi } from "@/components/admin/AdminFormalar";

export const metadata = { title: "Yangi joy" };

export default function YangiJoy() {
  return (
    <div className="max-w-4xl space-y-5">
      <Link href="/admin/joylar" className="inline-flex items-center gap-1.5 text-sm text-xira hover:text-siyoh">
        <ArrowLeft size={16} /> Joylar
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">Yangi joy qo&apos;shish</h1>
      <Karta className="p-5">
        <JoyFormasi />
      </Karta>
      <p className="text-sm text-xira">Saqlangandan keyin xizmatlar va ish jadvalini qo&apos;shasiz. Standart jadval: Du–Sh, 09:00–19:00.</p>
    </div>
  );
}
