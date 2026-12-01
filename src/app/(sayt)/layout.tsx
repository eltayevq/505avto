import { SaytHeader, PastkiMenyu } from "@/components/sayt/SaytNavigatsiya";
import { Footer } from "@/components/sayt/Footer";
import { TashrifKuzatuvchi } from "@/components/sayt/TashrifKuzatuvchi";
import { TaqqoslashPaneli } from "@/components/sayt/TaqqoslashPaneli";

export default function SaytLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SaytHeader />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <TaqqoslashPaneli />
      <PastkiMenyu />
      <TashrifKuzatuvchi />
    </>
  );
}
