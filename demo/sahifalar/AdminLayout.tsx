import { ShieldCheck } from "lucide-react";
import { useFoydalanuvchi } from "../foydalanuvchi";
import { kechikkanSoni } from "../sorovlar";
import { useOmbor } from "../store";
import { rolniTanla } from "@/actions/rol";
import { Karta, tugma } from "@/components/ui";
import { Logo } from "@/components/sayt/Logo";
import { AdminMenyu } from "@/components/admin/AdminMenyu";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  useOmbor();
  const f = useFoydalanuvchi();
  if (f.rol !== "ADMIN") {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <Karta className="p-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-[4px] bg-fon">
            <ShieldCheck size={22} />
          </span>
          <h1 className="mt-4 text-xl font-semibold">Admin paneli</h1>
          <p className="mt-1 text-sm text-xira">Bu bo&apos;lim platforma administratori uchun. Test rejimida «Admin» rolini tanlang.</p>
          <form action={rolniTanla} className="mt-5">
            <input type="hidden" name="rol" value="ADMIN" />
            <button className={tugma("asosiy", "md", "w-full")}>Admin sifatida kirish</button>
          </form>
        </Karta>
      </div>
    );
  }
  const kechikkan = kechikkanSoni();

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col lg:flex-row">
      <aside className="bg-asfalt px-4 text-white py-4 lg:sticky lg:top-0 lg:h-dvh lg:self-start lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r lg:py-6">
        <div className="mb-4 flex items-center justify-between lg:mb-8 lg:block">
          <Logo href="/admin" och />
          <p className="text-xs text-white/60 lg:mt-2">Admin paneli</p>
        </div>
        <AdminMenyu kechikkan={kechikkan} />
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 pb-20 lg:px-8">{children}</main>
    </div>
  );
}
