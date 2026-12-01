import { ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { rolniTanla } from "@/actions/rol";
import { Karta, tugma } from "@/components/ui";
import { Logo } from "@/components/sayt/Logo";
import { AdminMenyu } from "@/components/admin/AdminMenyu";

export const metadata = { title: { default: "Admin paneli", template: "%s · Admin" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const f = await joriyFoydalanuvchi();
  if (f.rol !== "ADMIN") {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <Karta className="p-6 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-fon">
            <ShieldCheck size={22} />
          </span>
          <h1 className="mt-4 text-xl font-medium">Admin paneli</h1>
          <p className="mt-1 text-sm text-xira">Bu bo&apos;lim platforma administratori uchun. Test rejimida «Admin» rolini tanlang.</p>
          <form action={rolniTanla} className="mt-5">
            <input type="hidden" name="rol" value="ADMIN" />
            <button className={tugma("asosiy", "md", "w-full")}>Admin sifatida kirish</button>
          </form>
        </Karta>
      </div>
    );
  }
  const [kechikkan, arizalar] = await Promise.all([
    db.bron.count({ where: { holat: "KUTILMOQDA", javobMuddati: { lt: new Date() } } }),
    db.hamkorAriza.count({ where: { holat: "YANGI" } }),
  ]);

  return (
    <div className="mx-auto flex max-w-[1400px] flex-col lg:flex-row">
      <aside className="border-b border-chiziq bg-sirt px-4 py-4 lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r lg:py-6">
        <div className="mb-4 flex items-center justify-between lg:mb-8 lg:block">
          <Logo href="/admin" />
          <p className="text-xs text-xira lg:mt-1">Admin paneli</p>
        </div>
        <AdminMenyu kechikkan={kechikkan} arizalar={arizalar} />
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 pb-20 lg:px-8">{children}</main>
    </div>
  );
}
