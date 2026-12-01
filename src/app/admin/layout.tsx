import { KeyRound, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { adminParolBor, joriyFoydalanuvchi } from "@/lib/auth";
import { PanelYopiq } from "@/components/kirish/PanelYopiq";
import { AdminParolFormasi } from "@/components/kirish/AdminParolFormasi";
import { Logo } from "@/components/sayt/Logo";
import { AdminMenyu } from "@/components/admin/AdminMenyu";

export const metadata = { title: { default: "Admin paneli", template: "%s · Admin" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const f = await joriyFoydalanuvchi();
  if (!f.kirgan) {
    return (
      <PanelYopiq belgi={<ShieldCheck size={22} />} sarlavha="Admin paneli" matn="Admin raqami bilan kiring." kirishManzili="/kirish?qayerga=/admin&sabab=admin" />
    );
  }
  if (f.adminParolKerak) {
    return (
      <PanelYopiq
        belgi={<KeyRound size={22} />}
        sarlavha="Admin paroli"
        matn={
          adminParolBor()
            ? "Xavfsizlik uchun admin parolini kiriting."
            : "SMS xizmati hali ulanmagan, shuning uchun admin panel faqat parol bilan ochiladi. Vercel sozlamalarida ADMIN_PAROL o'zgaruvchisini qo'shing."
        }
        chiqishBor
      >
        {adminParolBor() && <AdminParolFormasi />}
      </PanelYopiq>
    );
  }
  if (!f.adminmi) {
    return <PanelYopiq belgi={<ShieldCheck size={22} />} sarlavha="Ruxsat yo'q" matn={`${f.telefon} raqami admin emas.`} chiqishBor havola={{ href: "/", matn: "Saytga qaytish" }} />;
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
