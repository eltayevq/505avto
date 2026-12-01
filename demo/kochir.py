"""
Demo sahifalarini src/app dagi asl sahifalardan avtomatik yasaydi.
Server qismlari (async, prisma, cookies) brauzer ombori bilan almashtiriladi.
Ishga tushirish: python3 demo/kochir.py   (demo/build.mjs buni o'zi chaqiradi)
"""
import os
import re
import sys

ILDIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHIQ = os.path.join(ILDIZ, "demo", "sahifalar")
xatolar = []


def oq(p):
    return open(os.path.join(ILDIZ, p), encoding="utf8").read()


def yoz(nom, s):
    for taqiq in ["@/lib/db", "@/lib/testRejim", "@prisma/client", "await ", "async function"]:
        if taqiq in s:
            xatolar.append(f"{nom}: '{taqiq}' qolib ketdi")
    open(os.path.join(CHIQ, nom), "w", encoding="utf8").write(s)


def al(s, eski, yangi, nom):
    if eski not in s:
        xatolar.append(f"{nom}: topilmadi -> {eski[:70]!r}")
    return s.replace(eski, yangi)


def kesib_al(s, bosh, oxir, yangi, nom):
    try:
        a = s.index(bosh)
        b = s.index(oxir, a)
    except ValueError:
        xatolar.append(f"{nom}: kesish chegarasi topilmadi -> {bosh[:50]!r}")
        return s
    return s[:a] + yangi + s[b:]


def metasiz(s):
    s = s.replace('import type { Metadata } from "next";\n', "")
    s = re.sub(r"export const metadata(: Metadata)? = \{[^\n]*\};\n\n?", "", s)
    return s


# ---------------- Mijoz sahifalari ----------------
n = "BoshSahifa.tsx"
s = oq("src/app/(sayt)/page.tsx")
s = al(s, 'import { joylarRoyxati, joylarSoni } from "@/lib/sorovlar/joylar";\nimport { keyingiBoshVaqtlar, mijozBronlari } from "@/lib/sorovlar/bronlar";\nimport { joriyFoydalanuvchi } from "@/lib/testRejim";',
       'import { joylarRoyxati, joylarSoni, keyingiBoshVaqtlar, mijozBronlari } from "../sorovlar";\nimport { useFoydalanuvchi } from "../foydalanuvchi";\nimport { useOmbor } from "../store";', n)
s = al(s, "export default async function BoshSahifa() {", "export function BoshSahifa() {\n  useOmbor();", n)
s = al(s, """  const f = await joriyFoydalanuvchi();
  const [joylar, sonlar, bronlar, boshVaqtlar] = await Promise.all([
    joylarRoyxati(),
    joylarSoni(),
    f.mijozTelefon ? mijozBronlari(f.mijozTelefon) : Promise.resolve([]),
    keyingiBoshVaqtlar(5),
  ]);""", """  const f = useFoydalanuvchi();
  const joylar = joylarRoyxati();
  const sonlar = joylarSoni();
  const bronlar = f.mijozTelefon ? mijozBronlari(f.mijozTelefon) : [];
  const boshVaqtlar = keyingiBoshVaqtlar(5);""", n)
yoz(n, s)

n = "JoylarSahifasi.tsx"
s = metasiz(oq("src/app/(sayt)/joylar/page.tsx"))
s = al(s, 'import { joylarRoyxati, SARALASH } from "@/lib/sorovlar/joylar";', 'import { joylarRoyxati, SARALASH } from "../sorovlar";\nimport { useOmbor } from "../store";', n)
s = al(s, "export default async function JoylarSahifasi({ searchParams }: { searchParams: Promise<SP> }) {\n  const sp = await searchParams;",
       "export function JoylarSahifasi({ sp }: { sp: SP }) {\n  useOmbor();", n)
s = al(s, "const joylar = await joylarRoyxati(", "const joylar = joylarRoyxati(", n)
yoz(n, s)

n = "JoySahifasi.tsx"
s = metasiz(oq("src/app/(sayt)/joylar/[slug]/page.tsx"))
s = al(s, 'import { notFound } from "next/navigation";\n', "", n)
s = al(s, 'import { joyBatafsil } from "@/lib/sorovlar/joylar";\nimport { joriyFoydalanuvchi } from "@/lib/testRejim";',
       'import { joyBatafsil } from "../sorovlar";\nimport { useFoydalanuvchi } from "../foydalanuvchi";\nimport { useOmbor } from "../store";\nimport { Topilmadi } from "@/components/sayt/Topilmadi";', n)
s = al(s, 'import { profilOl } from "@/lib/sorovlar/profil";', 'import { profilOl } from "../sorovlar";', n)
s = al(s, "const profil = f.mijozTelefon ? await profilOl(f.mijozTelefon) : null;", "const profil = f.mijozTelefon ? profilOl(f.mijozTelefon) : null;", n)
s = kesib_al(s, "type Props", "export default async function JoySahifasi", "", n)
s = al(s, "export default async function JoySahifasi({ params, searchParams }: Props) {\n  const { slug } = await params;\n  const sp = await searchParams;\n  const [joy, f] = await Promise.all([joyBatafsil(slug), joriyFoydalanuvchi()]);\n  if (!joy || (!joy.faol && f.rol !== \"ADMIN\")) notFound();",
       "export function JoySahifasi({ slug, sp }: { slug: string; sp: Record<string, string | undefined> }) {\n  useOmbor();\n  const f = useFoydalanuvchi();\n  const joy = joyBatafsil(slug);\n  if (!joy || (!joy.faol && f.rol !== \"ADMIN\")) return <Topilmadi />;", n)
yoz(n, s)

n = "BronSahifasi.tsx"
s = metasiz(oq("src/app/(sayt)/bron/[kod]/page.tsx"))
s = al(s, 'import { notFound } from "next/navigation";\n', "", n)
s = al(s, 'import { bronKodBoyicha } from "@/lib/sorovlar/bronlar";', 'import { bronKodBoyicha } from "../sorovlar";\nimport { useOmbor } from "../store";\nimport { Topilmadi } from "@/components/sayt/Topilmadi";', n)
s = al(s, 'import { joriyFoydalanuvchi } from "@/lib/testRejim";', 'import { useFoydalanuvchi } from "../foydalanuvchi";', n)
s = kesib_al(s, "type Props", "export default async function BronSahifasi", "", n)
s = al(s, "export default async function BronSahifasi({ params, searchParams }: Props) {\n  const { kod } = await params;\n  const sp = await searchParams;\n  const [bron, f] = await Promise.all([bronKodBoyicha(decodeURIComponent(kod)), joriyFoydalanuvchi()]);\n  if (!bron) notFound();",
       "export function BronSahifasi({ kod, sp }: { kod: string; sp: Record<string, string | undefined> }) {\n  useOmbor();\n  const f = useFoydalanuvchi();\n  const bron = bronKodBoyicha(decodeURIComponent(kod));\n  if (!bron) return <Topilmadi />;", n)
yoz(n, s)

n = "MeningBronlarim.tsx"
s = metasiz(oq("src/app/(sayt)/mening-bronlarim/page.tsx"))
s = al(s, 'import { mijozBronlari } from "@/lib/sorovlar/bronlar";\nimport { joriyFoydalanuvchi } from "@/lib/testRejim";', 'import { mijozBronlari } from "../sorovlar";\nimport { useFoydalanuvchi } from "../foydalanuvchi";\nimport { useOmbor } from "../store";', n)
s = al(s, "export default async function MeningBronlarim({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {\n  const { tab } = await searchParams;\n  const f = await joriyFoydalanuvchi();",
       "export function MeningBronlarim({ tab }: { tab?: string }) {\n  useOmbor();\n  const f = useFoydalanuvchi();", n)
s = al(s, "const bronlar = await mijozBronlari(", "const bronlar = mijozBronlari(", n)
yoz(n, s)

n = "TaqqoslashSahifasi.tsx"
s = metasiz(oq("src/app/(sayt)/taqqoslash/page.tsx"))
s = al(s, 'import { joylarRoyxati } from "@/lib/sorovlar/joylar";', 'import { joylarRoyxati } from "../sorovlar";\nimport { useOmbor } from "../store";', n)
s = al(s, "export default async function TaqqoslashSahifasi({ searchParams }: { searchParams: Promise<{ j?: string }> }) {\n  const { j } = await searchParams;",
       "export function TaqqoslashSahifasi({ j }: { j?: string }) {\n  useOmbor();", n)
s = al(s, "const hammasi = sluglar.length ? await joylarRoyxati() : [];", "const hammasi = sluglar.length ? joylarRoyxati() : [];", n)
yoz(n, s)

n = "Profil.tsx"
s = metasiz(oq("src/app/(sayt)/profil/[[...bolim]]/page.tsx"))
s = al(s, 'import { profilOl } from "@/lib/sorovlar/profil";\nimport { mijozBronlari } from "@/lib/sorovlar/bronlar";\nimport { joriyFoydalanuvchi } from "@/lib/testRejim";',
       'import { mijozBronlari, profilOl } from "../sorovlar";\nimport { useFoydalanuvchi } from "../foydalanuvchi";\nimport { useOmbor } from "../store";', n)
s = al(s, "export default async function Profil({ params }: { params: Promise<{ bolim?: string[] }> }) {\n  const bolim = (await params).bolim?.[0];\n  const f = await joriyFoydalanuvchi();", "export function Profil({ bolim }: { bolim?: string }) {\n  useOmbor();\n  const f = useFoydalanuvchi();", n)
s = al(s, "  const [profil, bronlar] = await Promise.all([profilOl(f.mijozTelefon), mijozBronlari(f.mijozTelefon)]);", "  const profil = profilOl(f.mijozTelefon);\n  const bronlar = mijozBronlari(f.mijozTelefon);", n)
yoz(n, s)

n = "BronQilish.tsx"
s = metasiz(oq("src/app/(sayt)/bron-qilish/page.tsx"))
s = al(s, 'import { joyBatafsil } from "@/lib/sorovlar/joylar";\nimport { profilOl } from "@/lib/sorovlar/profil";\nimport { joriyFoydalanuvchi } from "@/lib/testRejim";',
       'import { joyBatafsil, profilOl } from "../sorovlar";\nimport { useFoydalanuvchi } from "../foydalanuvchi";\nimport { useOmbor } from "../store";', n)
s = al(s, "export default async function BronQilish({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {\n  const sp = await searchParams;\n  const f = await joriyFoydalanuvchi();\n  const joy = sp.joy ? await joyBatafsil(sp.joy) : null;",
       "export function BronQilish({ sp }: { sp: Record<string, string | undefined> }) {\n  useOmbor();\n  const f = useFoydalanuvchi();\n  const joy = sp.joy ? joyBatafsil(sp.joy) : null;", n)
s = al(s, "const profil = f.mijozTelefon ? await profilOl(f.mijozTelefon) : null;", "const profil = f.mijozTelefon ? profilOl(f.mijozTelefon) : null;", n)
yoz(n, s)

# ---------------- Hamkor ----------------
n = "HamkorLayout.tsx"
s = oq("src/app/hamkor/layout.tsx")
s = al(s, 'import { db } from "@/lib/db";\nimport { joriyFoydalanuvchi } from "@/lib/testRejim";\n', 'import { useFoydalanuvchi } from "../foydalanuvchi";\nimport { joyTop } from "../sorovlar";\nimport { useOmbor } from "../store";\n', n)
s = re.sub(r"export const metadata = \{[^\n]*\};\n\n", "", s)
s = al(s, "export default async function HamkorLayout({ children }: { children: React.ReactNode }) {\n  const f = await joriyFoydalanuvchi();\n  const joy = f.hamkorJoyId ? await db.joy.findUnique({ where: { id: f.hamkorJoyId } }) : null;",
       "export function HamkorLayout({ children }: { children: React.ReactNode }) {\n  useOmbor();\n  const f = useFoydalanuvchi();\n  const joy = joyTop(f.hamkorJoyId);", n)
yoz(n, s)

n = "HamkorBoshPanel.tsx"
s = oq("src/app/hamkor/page.tsx")
s = al(s, 'import { db } from "@/lib/db";\nimport { joriyFoydalanuvchi } from "@/lib/testRejim";\nimport { BRON_INCLUDE, hamkorBronT, ortachaJavobDaqiqa } from "@/lib/sorovlar/bronlar";\nimport { reytinglar } from "@/lib/sorovlar/joylar";',
       'import { useFoydalanuvchi } from "../foydalanuvchi";\nimport { hamkorBronT, ortachaJavobDaqiqa, reytinglar, toliq } from "../sorovlar";\nimport { useOmbor } from "../store";', n)
s = kesib_al(s, "export default async function HamkorBoshPanel() {", "  const r = rey.get(joyId);", '''export function HamkorBoshPanel() {
  const o = useOmbor();
  const f = useFoydalanuvchi();
  const joyId = f.hamkorJoyId!;
  const hozir = toshkentHozir();
  const haftaOldin = sanaQosh(hozir.sana, -6);
  const meniki = o.bronlar.filter((b) => b.joyId === joyId).map(toliq);
  const tartib = (a: { sana: string; vaqt: string }, b: { sana: string; vaqt: string }) => (a.sana + a.vaqt).localeCompare(b.sana + b.vaqt);
  const yangi = meniki.filter((b) => b.holat === "KUTILMOQDA").sort((a, b) => +a.yaratilgan - +b.yaratilgan);
  const taklif = meniki.filter((b) => b.holat === "VAQT_TAKLIF_QILINDI").sort(tartib);
  const bugungi = meniki.filter((b) => b.sana === hozir.sana && ["TASDIQLANDI", "JARAYONDA", "YAKUNLANDI", "KELMADI"].includes(b.holat)).sort(tartib);
  const yaqin = meniki.filter((b) => b.sana > hozir.sana && b.sana <= sanaQosh(hozir.sana, 7) && b.holat === "TASDIQLANDI").sort(tartib);
  const haftaYakun = meniki.filter((b) => b.holat === "YAKUNLANDI" && b.sana >= haftaOldin && b.sana <= hozir.sana).length;
  const rey = reytinglar();
  const javob = ortachaJavobDaqiqa(joyId);
''', n)
yoz(n, s)

n = "HamkorBronlar.tsx"
s = oq("src/app/hamkor/bronlar/page.tsx")
s = al(s, 'import type { Prisma } from "@prisma/client";\n', "", n)
s = al(s, 'import { db } from "@/lib/db";\nimport { joriyFoydalanuvchi } from "@/lib/testRejim";\nimport { BRON_INCLUDE, hamkorBronT } from "@/lib/sorovlar/bronlar";',
       'import { useFoydalanuvchi } from "../foydalanuvchi";\nimport { hamkorBronT, toliq } from "../sorovlar";\nimport { useOmbor } from "../store";', n)
s = re.sub(r"export const metadata = \{[^\n]*\};\n\n", "", s)
s = kesib_al(s, "export default async function HamkorBronlar", "  const guruhlar = new Map", '''export function HamkorBronlar({ sp }: { sp: { tab?: string; sana?: string } }) {
  const o = useOmbor();
  const tab = TABLAR.some((t) => t.k === sp.tab) ? sp.tab! : "kelgusi";
  const f = useFoydalanuvchi();
  const bugun = toshkentHozir().sana;
  const holatda = (ro: string[]) => (b: { holat: string }) => ro.includes(b.holat);
  let ro = o.bronlar.filter((b) => b.joyId === f.hamkorJoyId);
  if (tab === "kelgusi") ro = ro.filter((b) => b.sana >= bugun).filter(holatda(["KUTILMOQDA", "VAQT_TAKLIF_QILINDI", "TASDIQLANDI", "JARAYONDA"]));
  if (tab === "yangi") ro = ro.filter(holatda(["KUTILMOQDA", "VAQT_TAKLIF_QILINDI"]));
  if (tab === "tasdiqlangan") ro = ro.filter(holatda(["TASDIQLANDI", "JARAYONDA"]));
  if (tab === "yakunlangan") ro = ro.filter(holatda(["YAKUNLANDI"]));
  if (tab === "bekor") ro = ro.filter(holatda(["BEKOR_QILINDI", "RAD_ETILDI", "KELMADI"]));
  if (sp.sana) ro = ro.filter((b) => b.sana === sp.sana);
  const kelgusiTartib = tab === "kelgusi" || tab === "yangi" || tab === "tasdiqlangan";
  const bronlar = ro
    .sort((a, b) => (kelgusiTartib ? 1 : -1) * (a.sana + a.vaqt).localeCompare(b.sana + b.vaqt))
    .slice(0, 100)
    .map(toliq);

''', n)
yoz(n, s)

n = "HamkorSharhlar.tsx"
s = oq("src/app/hamkor/sharhlar/page.tsx")
s = al(s, 'import { db } from "@/lib/db";\nimport { joriyFoydalanuvchi } from "@/lib/testRejim";\nimport { reytinglar } from "@/lib/sorovlar/joylar";',
       'import { useFoydalanuvchi } from "../foydalanuvchi";\nimport { reytinglar, toliq } from "../sorovlar";\nimport { useOmbor } from "../store";', n)
s = re.sub(r"export const metadata = \{[^\n]*\};\n\n", "", s)
s = kesib_al(s, "export default async function HamkorSharhlar", "  const r = rey.get(joyId);", '''export function HamkorSharhlar() {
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
''', n)
yoz(n, s)

n = "JadvalSozlamalari.tsx"
s = oq("src/components/jadval/JadvalSozlamalari.tsx")
s = al(s, 'import { db } from "@/lib/db";\nimport { boshVaqtlarniHisobla } from "@/lib/sorovlar/bronlar";', 'import { boshVaqtlarniHisobla, joyTop } from "../sorovlar";\nimport { useOmbor } from "../store";', n)
s = al(s, 'from "./JadvalBoshqaruvi";', 'from "@/components/jadval/JadvalBoshqaruvi";', n)
s = kesib_al(s, "export async function JadvalSozlamalari", "  const daraja = joy.bronDarajasi as Daraja;", '''export function JadvalSozlamalari({ joyId, adminmi }: { joyId: string; adminmi?: boolean }) {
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
''', n)
s = al(s, "vaqtlar: Awaited<ReturnType<typeof boshVaqtlarniHisobla>> }", "vaqtlar: ReturnType<typeof boshVaqtlarniHisobla> }", n)
s = al(s, "vaqtlar: await boshVaqtlarniHisobla(", "vaqtlar: boshVaqtlarniHisobla(", n)
s = al(s, "<IshVaqtiFormasi key={joy.yangilangan.toISOString()} joyId", "<IshVaqtiFormasi key={joy.id + JSON.stringify(joy.ishVaqtlari)} joyId", n)
yoz(n, s)

# ---------------- Admin ----------------
n = "AdminLayout.tsx"
s = oq("src/app/admin/layout.tsx")
s = al(s, 'import { db } from "@/lib/db";\nimport { joriyFoydalanuvchi } from "@/lib/testRejim";\n', 'import { useFoydalanuvchi } from "../foydalanuvchi";\nimport { kechikkanSoni } from "../sorovlar";\nimport { useOmbor } from "../store";\n', n)
s = re.sub(r"export const metadata = \{[^\n]*\};\n\n", "", s)
s = al(s, "export default async function AdminLayout({ children }: { children: React.ReactNode }) {\n  const f = await joriyFoydalanuvchi();", "export function AdminLayout({ children }: { children: React.ReactNode }) {\n  useOmbor();\n  const f = useFoydalanuvchi();", n)
s = al(s, '  const kechikkan = await db.bron.count({ where: { holat: "KUTILMOQDA", javobMuddati: { lt: new Date() } } });', "  const kechikkan = kechikkanSoni();", n)
yoz(n, s)

n = "AdminStatistika.tsx"
s = oq("src/app/admin/page.tsx")
s = al(s, 'import { umumiyStatistika, joylarStatistikasi } from "@/lib/sorovlar/statistika";', 'import { umumiyStatistika, joylarStatistikasi } from "../sorovlar";\nimport { useOmbor } from "../store";', n)
s = re.sub(r"export const metadata = \{[^\n]*\};\n\n", "", s)
s = al(s, "export default async function AdminStatistika({ searchParams }: { searchParams: Promise<{ d?: string }> }) {\n  const { d } = await searchParams;", "export function AdminStatistika({ d }: { d?: string }) {\n  useOmbor();", n)
s = al(s, "  const [s, joylar] = await Promise.all([umumiyStatistika(kun), joylarStatistikasi(kun)]);", "  const s = umumiyStatistika(kun);\n  const joylar = joylarStatistikasi(kun);", n)
yoz(n, s)

n = "AdminJoylar.tsx"
s = oq("src/app/admin/joylar/page.tsx")
s = al(s, 'import { joylarStatistikasi } from "@/lib/sorovlar/statistika";', 'import { joylarStatistikasi } from "../sorovlar";\nimport { useOmbor } from "../store";', n)
s = re.sub(r"export const metadata = \{[^\n]*\};\n\n", "", s)
s = al(s, 'export default async function AdminJoylar({ searchParams }: { searchParams: Promise<{ q?: string }> }) {\n  const { q = "" } = await searchParams;\n  const hammasi = await joylarStatistikasi(30);',
       'export function AdminJoylar({ q = "" }: { q?: string }) {\n  useOmbor();\n  const hammasi = joylarStatistikasi(30);', n)
yoz(n, s)

n = "YangiJoy.tsx"
s = oq("src/app/admin/joylar/yangi/page.tsx")
s = re.sub(r"export const metadata = \{[^\n]*\};\n\n", "", s)
s = al(s, "export default function YangiJoy()", "export function YangiJoy()", n)
yoz(n, s)

n = "AdminJoy.tsx"
s = oq("src/app/admin/joylar/[id]/page.tsx")
s = al(s, 'import { notFound } from "next/navigation";\n', "", n)
s = al(s, 'import { db } from "@/lib/db";\nimport { joyKunlikStatistika } from "@/lib/sorovlar/statistika";\nimport { reytinglar } from "@/lib/sorovlar/joylar";',
       'import { joyKunlikStatistika, joyTop, reytinglar, toliq } from "../sorovlar";\nimport { ombor, useOmbor } from "../store";\nimport { Topilmadi } from "@/components/sayt/Topilmadi";', n)
s = al(s, 'import { JadvalSozlamalari } from "@/components/jadval/JadvalSozlamalari";', 'import { JadvalSozlamalari } from "./JadvalSozlamalari";', n)
s = kesib_al(s, "type Props", "export default async function AdminJoy", "", n)
s = kesib_al(s, "export default async function AdminJoy", "\n  return (", '''export function AdminJoy({ id, sp }: { id: string; sp: { tab?: string; yangi?: string } }) {
  const o = useOmbor();
  const tab = TABLAR.some((t) => t.k === sp.tab) ? sp.tab! : "asosiy";
  const asl = joyTop(id);
  if (!asl) return <Topilmadi />;
  const bronSoni = (xid?: string) => o.bronlar.filter((b) => b.joyId === id && (!xid || b.xizmatId === xid)).length;
  const joy = {
    ...asl,
    xizmatlar: [...asl.xizmatlar].sort((a, b) => a.tartib - b.tartib).map((x) => ({ ...x, _count: { bronlar: bronSoni(x.id) } })),
    _count: { bronlar: bronSoni() },
  };
  const r = reytinglar().get(id) ?? { ortacha: null, soni: 0 };
''', n)
s = al(s, "<JoyFormasi joy={joy} />", "<JoyFormasi key={joy.id + joy.yangilangan.toString()} joy={joy} />", n)
s = al(s, "async function JoyStat({ joyId }: { joyId: string }) {\n  const s = await joyKunlikStatistika(joyId, 30);", "function JoyStat({ joyId }: { joyId: string }) {\n  const s = joyKunlikStatistika(joyId, 30);", n)
s = al(s, 'async function JoyBronlari({ joyId }: { joyId: string }) {\n  const bronlar = await db.bron.findMany({ where: { joyId }, include: { xizmat: true }, orderBy: { yaratilgan: "desc" }, take: 50 });',
       "function JoyBronlari({ joyId }: { joyId: string }) {\n  const bronlar = ombor().bronlar.filter((b) => b.joyId === joyId).sort((a, b) => +b.yaratilgan - +a.yaratilgan).slice(0, 50).map(toliq);", n)
s = re.sub(r"export async function generateMetadata[\s\S]*?\n}\n\n", "", s)
yoz(n, s)

n = "AdminBronlar.tsx"
s = oq("src/app/admin/bronlar/page.tsx")
s = al(s, 'import type { Prisma } from "@prisma/client";\n', "", n)
s = al(s, 'import { db } from "@/lib/db";\n', 'import { toliq } from "../sorovlar";\nimport { useOmbor } from "../store";\n', n)
s = al(s, 'export const metadata = { title: "Bronlar" };\n', "", n)
s = kesib_al(s, "export default async function AdminBronlar", "  const sahifalar = Math.max", '''export function AdminBronlar({ sp }: { sp: SP }) {
  const o = useOmbor();
  const sahifa = Math.max(1, Number(sp.sahifa) || 1);
  const hozirD = new Date();
  const q = (sp.q ?? "").toLowerCase();
  const mos = o.bronlar
    .filter((b) => (sp.holat === "kechikkan" ? b.holat === "KUTILMOQDA" && !!b.javobMuddati && b.javobMuddati < hozirD : !isHolat(sp.holat) || b.holat === sp.holat))
    .filter((b) => !sp.joy || b.joyId === sp.joy)
    .filter((b) => (!sp.dan || b.sana >= sp.dan) && (!sp.gacha || b.sana <= sp.gacha))
    .filter((b) => !q || b.kod.toLowerCase().includes(q) || b.mijozTelefon.includes(sp.q!) || b.mijozIsm.toLowerCase().includes(q))
    .sort((a, b) => +b.yaratilgan - +a.yaratilgan);
  const jami = mos.length;
  const bronlar = mos.slice((sahifa - 1) * SAHIFA, sahifa * SAHIFA).map(toliq);
  const joylar = [...o.joylar].sort((a, b) => a.nom.localeCompare(b.nom));
''', n)
yoz(n, s)

n = "AdminBron.tsx"
s = oq("src/app/admin/bronlar/[id]/page.tsx")
s = al(s, 'import { notFound } from "next/navigation";\n', "", n)
s = al(s, 'import { db } from "@/lib/db";\n', 'import { toliq } from "../sorovlar";\nimport { useOmbor } from "../store";\nimport { Topilmadi } from "@/components/sayt/Topilmadi";\n', n)
s = re.sub(r"export const metadata = \{[^\n]*\};\n\n", "", s)
s = kesib_al(s, "export default async function AdminBron", "  const javobDaq", '''export function AdminBron({ id }: { id: string }) {
  const o = useOmbor();
  const asl = o.bronlar.find((x) => x.id === id);
  if (!asl) return <Topilmadi />;
  const t = toliq(asl);
  const b = { ...t, tarix: [...t.tarix].reverse() };
''', n)
s = al(s, "<BronTahrirFormasi bron={b} />", "<BronTahrirFormasi key={b.yangilangan.toString()} bron={b} />", n)
yoz(n, s)

n = "AdminSharhlar.tsx"
s = oq("src/app/admin/sharhlar/page.tsx")
s = al(s, 'import type { Prisma } from "@prisma/client";\n', "", n)
s = al(s, 'import { db } from "@/lib/db";\n', 'import { useOmbor } from "../store";\n', n)
s = re.sub(r"export const metadata = \{[^\n]*\};\n\n", "", s)
s = kesib_al(s, "export default async function AdminSharhlar", "  return (", '''export function AdminSharhlar({ sp }: { sp: { baho?: string; joy?: string; korinish?: string } }) {
  const o = useOmbor();
  const sharhlar = o.sharhlar
    .filter((s) => (sp.baho === "past" ? s.baho <= 3 : !sp.baho || s.baho === Number(sp.baho)))
    .filter((s) => !sp.joy || s.joyId === sp.joy)
    .filter((s) => sp.korinish !== "yashirin" || !s.korinadi)
    .sort((a, b) => +b.yaratilgan - +a.yaratilgan)
    .slice(0, 100)
    .map((s) => {
      const j = o.joylar.find((x) => x.id === s.joyId);
      const b = o.bronlar.find((x) => x.id === s.bronId);
      return { ...s, joy: { id: s.joyId, nom: j?.nom ?? "" }, bron: { id: s.bronId, kod: b?.kod ?? "" } };
    });
  const joylar = [...o.joylar].sort((a, b) => a.nom.localeCompare(b.nom));
''', n)
yoz(n, s)

n = "AdminMijozlar.tsx"
s = oq("src/app/admin/mijozlar/page.tsx")
s = al(s, 'import { db } from "@/lib/db";\n', 'import { useOmbor } from "../store";\n', n)
s = re.sub(r"export const metadata = \{[^\n]*\};\n\n", "", s)
s = kesib_al(s, "export default async function AdminMijozlar", "  const map = new Map", '''export function AdminMijozlar({ q = "" }: { q?: string }) {
  const o = useOmbor();
  const bronlar = [...o.bronlar].sort((a, b) => +b.yaratilgan - +a.yaratilgan);
''', n)
yoz(n, s)

if xatolar:
    print("\n".join(xatolar))
    sys.exit(1)
print("demo sahifalari yangilandi")
