import { useEffect } from "react";
import { CloudOff, Loader2 } from "lucide-react";
import { RolAlmashtirgich } from "@/components/RolAlmashtirgich";
import { SaytHeader, PastkiMenyu } from "@/components/sayt/SaytNavigatsiya";
import { Footer } from "@/components/sayt/Footer";
import { TashrifKuzatuvchi } from "@/components/sayt/TashrifKuzatuvchi";
import { TaqqoslashPaneli } from "@/components/sayt/TaqqoslashPaneli";
import { Karta } from "@/components/ui";
import { BRAND_NAME } from "@/config/brand";
import { isSana } from "@/lib/vaqt";
import { joriy, useFoydalanuvchi } from "./foydalanuvchi";
import { ajrat, joriyManzil, navigate, useManzil } from "./router";
import { boshVaqtlarniHisobla } from "./sorovlar";
import { ombor, tashrifYozD, useOmbor, yangiId } from "./store";
import { BoshSahifa } from "./sahifalar/BoshSahifa";
import { JoylarSahifasi } from "./sahifalar/JoylarSahifasi";
import { JoySahifasi } from "./sahifalar/JoySahifasi";
import { BronSahifasi } from "./sahifalar/BronSahifasi";
import { MeningBronlarim } from "./sahifalar/MeningBronlarim";
import { TaqqoslashSahifasi } from "./sahifalar/TaqqoslashSahifasi";
import { Profil } from "./sahifalar/Profil";
import { BronQilish } from "./sahifalar/BronQilish";
import { HamkorLayout } from "./sahifalar/HamkorLayout";
import { HamkorBoshPanel } from "./sahifalar/HamkorBoshPanel";
import { HamkorBronlar } from "./sahifalar/HamkorBronlar";
import { HamkorSozlamalar } from "./sahifalar/HamkorSozlamalar";
import { HamkorSharhlar } from "./sahifalar/HamkorSharhlar";
import { AdminLayout } from "./sahifalar/AdminLayout";
import { AdminStatistika } from "./sahifalar/AdminStatistika";
import { AdminJoylar } from "./sahifalar/AdminJoylar";
import { YangiJoy } from "./sahifalar/YangiJoy";
import { AdminJoy } from "./sahifalar/AdminJoy";
import { AdminBronlar } from "./sahifalar/AdminBronlar";
import { AdminBron } from "./sahifalar/AdminBron";
import { AdminSharhlar } from "./sahifalar/AdminSharhlar";
import { AdminMijozlar } from "./sahifalar/AdminMijozlar";
import { Topilmadi } from "@/components/sayt/Topilmadi";

// ---- Next.js API marshrutlarining brauzerdagi o'rinbosarlari ----
function tashrifQabul(matn: string) {
  try {
    if (joriy().rol !== "MIJOZ") return;
    const d = JSON.parse(matn);
    const yol = String(d.yol || "").slice(0, 200);
    if (!yol.startsWith("/")) return;
    const m = yol.match(/^\/joylar\/([^/?#]+)/);
    const joyId = m ? (ombor().joylar.find((j) => j.slug === decodeURIComponent(m[1]))?.id ?? null) : null;
    void tashrifYozD({ id: yangiId("v"), mehmonId: String(d.mehmonId || "").slice(0, 64), yol, joyId, yaratilgan: new Date() });
  } catch {
    /* e'tiborsiz */
  }
}
const aslFetch = window.fetch.bind(window);
window.fetch = async (kirish: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof kirish === "string" ? kirish : kirish instanceof URL ? kirish.href : kirish.url;
  if (url.startsWith("/api/vaqtlar")) {
    const p = new URL(url, "http://x").searchParams;
    const sana = p.get("sana") ?? "";
    const vaqtlar = isSana(sana) ? boshVaqtlarniHisobla(p.get("joyId") ?? "", p.get("xizmatId") ?? "", sana) : [];
    return new Response(JSON.stringify({ vaqtlar }), { headers: { "content-type": "application/json" } });
  }
  if (url.startsWith("/api/tashrif")) {
    if (typeof init?.body === "string") tashrifQabul(init.body);
    return new Response(null, { status: 204 });
  }
  return aslFetch(kirish, init);
};
try {
  Object.defineProperty(navigator, "sendBeacon", {
    configurable: true,
    value: (url: string, data?: BodyInit | null) => {
      if (String(url).startsWith("/api/tashrif") && data instanceof Blob) {
        data.text().then(tashrifQabul);
        return true;
      }
      return false;
    },
  });
} catch {
  /* fetch zaxira yo'li ishlaydi */
}

// GET formalar (qidiruv) sahifadan chiqib ketmasin: hash marshrutga aylantiramiz.
// Ko'tarilish bosqichida tinglanadi, shunda React amallari bilan yuboriladigan formalar o'tkazib yuboriladi.
document.addEventListener(
  "submit",
  (e) => {
    // React onSubmit (ilova ildizida) avval ishlaydi; u to'xtatgan formalarga tegmaymiz
    if (e.defaultPrevented) return;
    const f = e.target as HTMLFormElement;
    const action = f.getAttribute("action");
    if (action && action.startsWith("javascript:")) return;
    if ((f.getAttribute("method") || "get").toLowerCase() !== "get") return;
    e.preventDefault();
    const p = new URLSearchParams();
    new FormData(f).forEach((v, k) => {
      if (typeof v === "string" && v) p.set(k, v);
    });
    const yol = action || ajrat(joriyManzil()).yol;
    navigate(`${yol}${p.size ? `?${p}` : ""}`);
  },
  false,
);

const SARLAVHALAR: [RegExp, string][] = [
  [/^\/admin/, "Admin paneli"],
  [/^\/hamkor/, "Hamkor paneli"],
  [/^\/joylar\/./, "Joy"],
  [/^\/joylar/, "Joylar"],
  [/^\/bron-qilish/, "Bron qilish"],
  [/^\/bron/, "Bron"],
  [/^\/mening-bronlarim/, "Bronlarim"],
  [/^\/taqqoslash/, "Taqqoslash"],
  [/^\/profil/, "Profil"],
];

function TestRejimPaneli() {
  const f = useFoydalanuvchi();
  const o = useOmbor();
  const joylar = [...o.joylar].sort((a, b) => a.nom.localeCompare(b.nom)).map((j) => ({ id: j.id, nom: j.nom, faol: j.faol }));
  return <RolAlmashtirgich rol={f.rol} hamkorJoyId={f.hamkorJoyId} joylar={joylar} />;
}

function Sayt({ children }: { children: React.ReactNode }) {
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

function Sahifa({ url }: { url: string }) {
  const { yol, sp } = ajrat(url);
  const q = Object.fromEntries(sp) as Record<string, string>;
  const qism = yol.split("/").filter(Boolean).map(decodeURIComponent);

  if (qism[0] === "hamkor") {
    const ichki =
      qism.length === 1 ? <HamkorBoshPanel /> :
      qism[1] === "bronlar" ? <HamkorBronlar sp={q} /> :
      qism[1] === "sozlamalar" ? <HamkorSozlamalar /> :
      qism[1] === "sharhlar" ? <HamkorSharhlar /> : <Topilmadi />;
    return <HamkorLayout>{ichki}</HamkorLayout>;
  }
  if (qism[0] === "admin") {
    const ichki =
      qism.length === 1 ? <AdminStatistika d={q.d} /> :
      qism[1] === "joylar" && qism.length === 2 ? <AdminJoylar q={q.q} /> :
      qism[1] === "joylar" && qism[2] === "yangi" ? <YangiJoy /> :
      qism[1] === "joylar" ? <AdminJoy id={qism[2]} sp={q} /> :
      qism[1] === "bronlar" && qism.length === 2 ? <AdminBronlar sp={q} /> :
      qism[1] === "bronlar" ? <AdminBron id={qism[2]} /> :
      qism[1] === "sharhlar" ? <AdminSharhlar sp={q} /> :
      qism[1] === "mijozlar" ? <AdminMijozlar q={q.q} /> : <Topilmadi />;
    return <AdminLayout>{ichki}</AdminLayout>;
  }
  const ichki =
    qism.length === 0 ? <BoshSahifa /> :
    qism[0] === "joylar" && qism.length === 1 ? <JoylarSahifasi sp={q} /> :
    qism[0] === "joylar" ? <JoySahifasi slug={qism[1]} sp={q} /> :
    qism[0] === "bron" ? <BronSahifasi kod={qism[1]} sp={q} /> :
    qism[0] === "mening-bronlarim" ? <MeningBronlarim tab={q.tab} /> :
    qism[0] === "taqqoslash" ? <TaqqoslashSahifasi j={q.j} /> :
    qism[0] === "profil" ? <Profil bolim={qism[1]} /> :
    qism[0] === "bron-qilish" ? <BronQilish sp={q} /> : <Topilmadi />;
  return <Sayt>{ichki}</Sayt>;
}

function Holat({ belgi, sarlavha, matn }: { belgi: React.ReactNode; sarlavha: string; matn?: string }) {
  return (
    <div className="mx-auto max-w-md px-4 py-24">
      <Karta className="p-6 text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-[4px] bg-fon text-xira">{belgi}</div>
        <p className="mt-4 font-semibold">{sarlavha}</p>
        {matn && <p className="mt-1 text-sm text-xira">{matn}</p>}
      </Karta>
    </div>
  );
}

export function App() {
  const url = useManzil();
  const o = useOmbor();
  useEffect(() => {
    const nom = SARLAVHALAR.find(([r]) => r.test(url))?.[1];
    document.title = nom ? `${nom} · ${BRAND_NAME}` : `${BRAND_NAME} — avtoservis va moykalarni bron qilish`;
  }, [url]);

  let ichki: React.ReactNode;
  if (o.holat === "yuklanmoqda") ichki = <Holat belgi={<Loader2 className="animate-spin" />} sarlavha="Yuklanmoqda..." />;
  else if (o.holat === "kirish_kerak")
    ichki = <Holat belgi={<CloudOff />} sarlavha="Ma'lumotlar bazasiga ulanib bo'lmadi" matn="Sayt claude.ai ichida, hisobingizga kirgan holda ochilganda ishlaydi." />;
  else if (o.holat === "xato") ichki = <Holat belgi={<CloudOff />} sarlavha="Xatolik" matn={o.xato} />;
  else if (!o.joylar.length) ichki = <Holat belgi={<CloudOff />} sarlavha="Hali joylar qo'shilmagan" matn="Test ma'lumotlari yuklanmoqda yoki o'chirilgan." />;
  else ichki = <Sahifa key={url.split("?")[0]} url={url} />;

  return (
    <div className="min-h-dvh font-sans">
      <TestRejimPaneli />
      {ichki}
    </div>
  );
}
