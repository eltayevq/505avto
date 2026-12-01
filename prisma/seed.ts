/**
 * Test ma'lumotlari: Toshkentdagi 14 ta joy, xizmatlar, ish jadvallari,
 * o'tgan va kelgusi bronlar, sharhlar va 30 kunlik tashriflar.
 * Ishga tushirish: npm run db:seed (baza tozalanib, qaytadan to'ldiriladi)
 */
import { PrismaClient } from "@prisma/client";
import { vaqtVariantlari, tugashVaqti, type JadvalJoy } from "../src/lib/bron/vaqtlar";
import { bronKodi } from "../src/lib/bron/kod";
import { sanaQosh, toshkentHozir, toshkentLahza } from "../src/lib/vaqt";
import type { Daraja, Holat, Tur } from "../src/lib/turlar";

const db = new PrismaClient();

// Takrorlanadigan tasodifiy sonlar (har safar bir xil natija)
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20261201);
const tanla = <T,>(arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length)];
const oraliq = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));

type XizmatK = [nom: string, narxDan: number, narxGacha: number | null, davomiylik: number];

interface JoyK {
  slug: string;
  nom: string;
  tur: Tur;
  tuman: string;
  manzil: string;
  moljal?: string;
  telefon: string;
  tavsif: string;
  daraja: Daraja;
  qadam?: number;
  tekshirilgan?: boolean;
  faol?: boolean;
  ish: { kunlar: number[]; ochilish: string; yopilish: string };
  xizmatlar: XizmatK[];
  ajratilgan?: { vaqtlar: string[]; sigim: number };
  resurslar?: { soni: number; tur: "BOKS" | "USTA" };
}

const DU_SH = [1, 2, 3, 4, 5, 6];
const HAR_KUNI = [1, 2, 3, 4, 5, 6, 7];

const JOYLAR: JoyK[] = [
  {
    slug: "motor-pro-servis",
    nom: "Motor Pro Servis",
    tur: "SERVIS",
    tuman: "Chilonzor",
    manzil: "Bunyodkor shoh ko'chasi, 12",
    moljal: "Chilonzor metrosi yonida",
    telefon: "+998 90 311 22 44",
    tavsif:
      "Yengil avtomobillarga kompleks texnik xizmat. Dvigatel, xodovoy va tormoz tizimi bo'yicha 12 yillik tajribali ustalar. Ehtiyot qismlar kafolat bilan.",
    daraja: "SOROV",
    ish: { kunlar: DU_SH, ochilish: "09:00", yopilish: "19:00" },
    xizmatlar: [
      ["Moy almashtirish", 80000, null, 30],
      ["Kompyuter diagnostika", 100000, null, 45],
      ["Xodovoy tekshiruvi", 50000, null, 30],
      ["Tormoz kolodkalarini almashtirish", 120000, 180000, 60],
      ["Dvigatel ta'miri", 500000, 3000000, 480],
    ],
  },
  {
    slug: "avto-doktor",
    nom: "Avto Doktor",
    tur: "SERVIS",
    tuman: "Yunusobod",
    manzil: "Amir Temur shoh ko'chasi, 108",
    moljal: "Yunusobod bozori ro'parasi",
    telefon: "+998 93 540 10 10",
    tavsif:
      "3 ta zamonaviy boks, rasmiy diagnostika uskunalari. Chevrolet, Kia va Hyundai avtomobillari bo'yicha ixtisoslashgan.",
    daraja: "TOLIQ",
    ish: { kunlar: DU_SH, ochilish: "09:00", yopilish: "20:00" },
    resurslar: { soni: 3, tur: "BOKS" },
    xizmatlar: [
      ["Moy almashtirish", 90000, null, 30],
      ["Kompyuter diagnostika", 120000, null, 60],
      ["G'ildirak burchagini sozlash (razval)", 150000, null, 60],
      ["Konditsionerni to'ldirish", 200000, 250000, 60],
      ["Tormoz tizimi ta'miri", 150000, 400000, 120],
    ],
  },
  {
    slug: "usta-bahodir-servis",
    nom: "Usta Bahodir Servis",
    tur: "SERVIS",
    tuman: "Sergeli",
    manzil: "Yangi Sergeli ko'chasi, 45",
    moljal: "Sergeli dehqon bozori yonida",
    telefon: "+998 97 702 33 15",
    tavsif:
      "Oilaviy ustaxona. Xodovoy, elektrika va gaz uskunalari bo'yicha arzon va halol xizmat.",
    daraja: "SOROV",
    ish: { kunlar: DU_SH, ochilish: "08:30", yopilish: "18:30" },
    xizmatlar: [
      ["Moy almashtirish", 70000, null, 30],
      ["Xodovoy ta'miri", 100000, 600000, 180],
      ["Elektrik nosozliklarni tuzatish", 80000, 300000, 90],
      ["Gaz uskunasiga xizmat (metan/propan)", 150000, null, 60],
    ],
  },
  {
    slug: "tez-servis-markazi",
    nom: "Tez Servis Markazi",
    tur: "SERVIS",
    tuman: "Mirzo Ulug'bek",
    manzil: "Mustaqillik shoh ko'chasi, 59A",
    moljal: "Buyuk Ipak Yo'li metrosi",
    telefon: "+998 99 880 45 45",
    tavsif:
      "Ekspress xizmat: moy, filtrlar, akkumulyator va antifriz 30–40 daqiqada. Kutish zalida Wi-Fi va choy.",
    daraja: "AJRATILGAN",
    ish: { kunlar: DU_SH, ochilish: "09:00", yopilish: "19:00" },
    ajratilgan: { vaqtlar: ["09:00", "11:00", "14:00", "16:30"], sigim: 2 },
    xizmatlar: [
      ["Moy va filtr almashtirish", 85000, null, 30],
      ["Ekspress diagnostika", 60000, null, 30],
      ["Akkumulyator almashtirish", 40000, null, 20],
      ["Antifriz almashtirish", 70000, null, 40],
    ],
  },
  {
    slug: "avto-elektrik-plus",
    nom: "Avto Elektrik Plus",
    tur: "SERVIS",
    tuman: "Yakkasaroy",
    manzil: "Shota Rustaveli ko'chasi, 33",
    telefon: "+998 90 123 77 88",
    tavsif: "Avtoelektrika, starter va generator ta'miri, signalizatsiya o'rnatish.",
    daraja: "SOROV",
    tekshirilgan: false,
    ish: { kunlar: DU_SH, ochilish: "10:00", yopilish: "19:00" },
    xizmatlar: [
      ["Elektr tizimi diagnostikasi", 100000, null, 60],
      ["Starter yoki generator ta'miri", 150000, 400000, 120],
      ["Signalizatsiya o'rnatish", 350000, 900000, 180],
    ],
  },
  {
    slug: "shina-plus",
    nom: "Shina Plus",
    tur: "SERVIS",
    tuman: "Olmazor",
    manzil: "Farobiy ko'chasi, 18",
    moljal: "Olmazor metrosi",
    telefon: "+998 95 145 00 77",
    tavsif:
      "Shinomontaj va balansirovka. 2 ta post, R13 dan R22 gacha disklar. Mavsumiy shina saqlash xizmati bor.",
    daraja: "TOLIQ",
    ish: { kunlar: HAR_KUNI, ochilish: "08:00", yopilish: "21:00" },
    resurslar: { soni: 2, tur: "BOKS" },
    xizmatlar: [
      ["Shina almashtirish (4 dona)", 120000, null, 40],
      ["Balansirovka (4 g'ildirak)", 80000, null, 30],
      ["Disk to'g'rilash", 100000, 250000, 60],
      ["Shinalarni mavsumiy saqlash", 300000, null, 20],
    ],
  },
  {
    slug: "toza-moyka",
    nom: "Toza Moyka",
    tur: "MOYKA",
    tuman: "Yunusobod",
    manzil: "Bog'ishamol ko'chasi, 220",
    moljal: "Minor masjidi yaqinida",
    telefon: "+998 90 977 11 22",
    tavsif:
      "4 boksli moyka. Yumshoq ko'pik, osmos suvi bilan chayish. Salon kimyoviy tozalash va motor yuvish.",
    daraja: "TOLIQ",
    ish: { kunlar: HAR_KUNI, ochilish: "08:00", yopilish: "23:00" },
    resurslar: { soni: 4, tur: "BOKS" },
    xizmatlar: [
      ["Kuzov yuvish", 40000, null, 30],
      ["Kompleks yuvish (ichi va tashi)", 90000, null, 60],
      ["Motor yuvish", 50000, null, 30],
      ["Salon kimyoviy tozalash", 450000, 700000, 240],
    ],
  },
  {
    slug: "kopik-moyka-24",
    nom: "Ko'pik Moyka 24",
    tur: "MOYKA",
    tuman: "Chilonzor",
    manzil: "Qatortol ko'chasi, 5",
    moljal: "Novza metrosi",
    telefon: "+998 33 300 24 24",
    tavsif: "Ertadan kechgacha ishlaydigan ekspress moyka. Bron qilganlar navbatsiz kiritiladi.",
    daraja: "AJRATILGAN",
    ish: { kunlar: HAR_KUNI, ochilish: "07:00", yopilish: "23:00" },
    ajratilgan: {
      vaqtlar: ["08:00", "09:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00"],
      sigim: 2,
    },
    xizmatlar: [
      ["Ekspress yuvish", 35000, null, 20],
      ["Kompleks yuvish", 80000, null, 50],
      ["Salonni changyutgich bilan tozalash", 30000, null, 20],
    ],
  },
  {
    slug: "aqua-car-wash",
    nom: "Aqua Car Wash",
    tur: "MOYKA",
    tuman: "Mirobod",
    manzil: "Taras Shevchenko ko'chasi, 21",
    moljal: "Oybek metrosi",
    telefon: "+998 94 666 70 70",
    tavsif:
      "Premium moyka: kontaktsiz yuvish, mum qoplash, salonni chuqur tozalash. Mijozlar uchun dam olish zali.",
    daraja: "TOLIQ",
    ish: { kunlar: HAR_KUNI, ochilish: "08:00", yopilish: "22:00" },
    resurslar: { soni: 3, tur: "BOKS" },
    xizmatlar: [
      ["Kontaktsiz yuvish", 45000, null, 30],
      ["Premium kompleks yuvish", 130000, null, 75],
      ["Mum qoplash", 80000, null, 30],
      ["Salon kimyoviy tozalash", 500000, 800000, 240],
    ],
  },
  {
    slug: "oqtepa-moyka",
    nom: "Oqtepa Moyka",
    tur: "MOYKA",
    tuman: "Yashnobod",
    manzil: "Maxtumquli ko'chasi, 77",
    telefon: "+998 91 555 40 40",
    tavsif: "Mahalla moykasi: arzon narx, tez xizmat. Damas va Labo ham yuviladi.",
    daraja: "SOROV",
    ish: { kunlar: HAR_KUNI, ochilish: "08:00", yopilish: "21:00" },
    xizmatlar: [
      ["Kuzov yuvish", 35000, null, 30],
      ["Kompleks yuvish", 70000, null, 60],
      ["Damas yoki Labo yuvish", 40000, null, 30],
    ],
  },
  {
    slug: "lux-detailing-studio",
    nom: "Lux Detailing Studio",
    tur: "DETAILING",
    tuman: "Mirobod",
    manzil: "Afrosiyob ko'chasi, 14",
    moljal: "Hilton mehmonxonasi orqasida",
    telefon: "+998 90 900 80 80",
    tavsif:
      "Kuzov polirovkasi, keramik qoplama va salonni chuqur tozalash. Har bir ish fotohisobot bilan topshiriladi.",
    daraja: "SOROV",
    ish: { kunlar: DU_SH, ochilish: "10:00", yopilish: "20:00" },
    xizmatlar: [
      ["Kuzov polirovkasi", 1500000, 2500000, 480],
      ["Keramik qoplama", 4000000, 8000000, 1440],
      ["Salon kimyoviy tozalash", 700000, 1200000, 360],
      ["Faralarni polirovka qilish", 200000, null, 60],
    ],
  },
  {
    slug: "polish-master",
    nom: "Polish Master",
    tur: "DETAILING",
    tuman: "Shayxontohur",
    manzil: "Navoiy ko'chasi, 40",
    telefon: "+998 98 120 50 50",
    tavsif: "Ekspress polirovka va faralarni tiklash. Kuniga faqat ikki mashina — har biriga to'liq e'tibor.",
    daraja: "AJRATILGAN",
    ish: { kunlar: DU_SH, ochilish: "10:00", yopilish: "19:00" },
    ajratilgan: { vaqtlar: ["10:00", "14:00"], sigim: 1 },
    xizmatlar: [
      ["Ekspress polirovka", 600000, null, 180],
      ["Faralarni tiklash", 180000, null, 60],
      ["Oynaga antidojd qoplama", 150000, null, 45],
    ],
  },
  {
    slug: "keramika-pro",
    nom: "Keramika Pro",
    tur: "DETAILING",
    tuman: "Yakkasaroy",
    manzil: "Bobur ko'chasi, 6",
    moljal: "Bobur bog'i yonida",
    telefon: "+998 93 777 06 06",
    tavsif: "Keramik qoplama, himoya plyonkasi va tonirovka. 2 ta yopiq, changsiz boks.",
    daraja: "TOLIQ",
    qadam: 60,
    ish: { kunlar: DU_SH, ochilish: "09:00", yopilish: "19:00" },
    resurslar: { soni: 2, tur: "BOKS" },
    xizmatlar: [
      ["Keramik qoplama (1 qatlam)", 3500000, null, 600],
      ["Himoya plyonkasi (old qism)", 6000000, 9000000, 600],
      ["Tonirovka", 400000, 900000, 180],
      ["Salon himoyasi", 900000, null, 240],
    ],
  },
  {
    slug: "nano-shield",
    nom: "Nano Shield",
    tur: "DETAILING",
    tuman: "Uchtepa",
    manzil: "Lutfiy ko'chasi, 9",
    telefon: "+998 90 404 04 04",
    tavsif: "Nano-keramika va polirovka. Hozircha tekshiruvdan o'tmagan, saytda ko'rinmaydi.",
    daraja: "SOROV",
    tekshirilgan: false,
    faol: false,
    ish: { kunlar: DU_SH, ochilish: "10:00", yopilish: "19:00" },
    xizmatlar: [
      ["Nano-keramika", 2500000, 4000000, 480],
      ["Polirovka", 1200000, null, 360],
    ],
  },
];

const ISMLAR = [
  "Aziz Karimov", "Dilshod Rahimov", "Jasur To'xtayev", "Sardor Aliyev", "Nodira Yusupova",
  "Malika Saidova", "Bekzod Ergashev", "Otabek Nurmatov", "Shahzod Qodirov", "Kamola Ismoilova",
  "Umid Xolmatov", "Rustam Abdullayev", "Feruza Hasanova", "Javohir Mirzayev", "Sherzod Usmonov",
  "Gulnoza Tursunova", "Akmal Sobirov", "Laziz Rashidov", "Madina Olimova", "Sanjar Bakirov",
];
const MASHINALAR = [
  "Chevrolet Cobalt", "Chevrolet Gentra", "Chevrolet Nexia 3", "Chevrolet Spark", "Chevrolet Malibu",
  "Chevrolet Tracker", "Chevrolet Onix", "Chevrolet Damas", "Chevrolet Lacetti", "Chevrolet Captiva",
  "BYD Song Plus", "Kia K5", "Hyundai Sonata", "Kia Sportage", "Toyota Camry", "BYD Chazor",
];
const SHARHLAR: Record<Tur, { yaxshi: string[]; ortacha: string[] }> = {
  SERVIS: {
    yaxshi: [
      "Tez va sifatli ishlashdi, narx oldindan aytilganidek bo'ldi.",
      "Diagnostika aniq chiqdi, keraksiz narsa sotishga urinishmadi.",
      "Navbatsiz kirdim, 40 daqiqada tayyor bo'ldi. Juda qulay.",
      "Ustalar hammasini tushuntirib berishdi. Ishonchli joy.",
      "Eski qismlarni ko'rsatib berishdi, bu menga yoqdi.",
    ],
    ortacha: [
      "Ish sifati yaxshi, lekin biroz kutishga to'g'ri keldi.",
      "Narxi biroz qimmat, ammo natijadan mamnunman.",
    ],
  },
  MOYKA: {
    yaxshi: [
      "Mashina yaltirab chiqdi, salon ham toza.",
      "Bron qilganim uchun navbat kutmadim, juda qulay.",
      "Xodimlar xushmuomala, ish tez bitdi.",
      "Narxi o'rtacha, sifati a'lo. Yana kelaman.",
    ],
    ortacha: [
      "Tez yuvishdi, lekin disklar to'liq tozalanmagan.",
      "Belgilangan vaqtda keldim, baribir 15 daqiqa kutdim.",
    ],
  },
  DETAILING: {
    yaxshi: [
      "Polirovkadan keyin mashina yangidek bo'ldi.",
      "Keramikadan juda mamnunman, suv o'zi oqib ketadi.",
      "Ish vaqtida topshirildi, hamma narsani ko'rsatib berishdi.",
      "Professional jamoa, tavsiya qilaman.",
    ],
    ortacha: ["Sifat zo'r, lekin narx yuqori.", "Ish yaxshi, ammo bir kun kechikib topshirishdi."],
  },
};

const TEST_TELEFON = "+998 90 000 00 01";
const TEST_ISM = "Aziz Karimov";

function telefon() {
  const kod = tanla(["90", "91", "93", "94", "95", "97", "98", "99", "33", "88"]);
  return `+998 ${kod} ${oraliq(100, 999)} ${String(oraliq(0, 99)).padStart(2, "0")} ${String(oraliq(0, 99)).padStart(2, "0")}`;
}
function raqam() {
  const h = "ABCDEHKMOPTXYZ";
  return `01 ${h[oraliq(0, h.length - 1)]} ${oraliq(100, 999)} ${h[oraliq(0, 13)]}${h[oraliq(0, 13)]}`;
}
const daq = (n: number) => n * 60_000;

function joyYarat(k: JoyK, hozir: Date) {
  return db.joy.create({
    data: {
      slug: k.slug,
      nom: k.nom,
      tur: k.tur,
      tuman: k.tuman,
      manzil: k.manzil,
      moljal: k.moljal,
      telefon: k.telefon,
      tavsif: k.tavsif,
      bronDarajasi: k.daraja,
      qadamDaqiqa: k.qadam ?? 30,
      tekshirilgan: k.tekshirilgan ?? true,
      faol: k.faol ?? true,
      // Test ma'lumoti: joy telefoni — hamkor paneliga kirish raqami
      hamkorlar: { create: { telefon: k.telefon } },
      yaratilgan: new Date(hozir.getTime() - daq(60 * 24 * oraliq(35, 90))),
      xizmatlar: {
        create: k.xizmatlar.map(([nom, narxDan, narxGacha, davomiylik], i) => ({
          nom, narxDan, narxGacha, davomiylik, tartib: i,
        })),
      },
      ishVaqtlari: {
        create: k.ish.kunlar.map((h) => ({ haftaKuni: h, ochilish: k.ish.ochilish, yopilish: k.ish.yopilish })),
      },
      ajratilganVaqtlar: k.ajratilgan
        ? { create: k.ajratilgan.vaqtlar.map((vaqt) => ({ vaqt, sigim: k.ajratilgan!.sigim })) }
        : undefined,
      resurslar: k.resurslar
        ? {
            create: Array.from({ length: k.resurslar.soni }, (_, i) => ({
              nom: `${i + 1}-${k.resurslar!.tur === "BOKS" ? "boks" : "usta"}`,
              tur: k.resurslar!.tur,
            })),
          }
        : undefined,
    },
    include: { xizmatlar: true, ishVaqtlari: true, ajratilganVaqtlar: true, resurslar: true },
  });
}

async function yuqoriBaholanganQil(sluglar: string[]) {
  for (const slug of sluglar) {
    const joy = await db.joy.findUnique({ where: { slug } });
    if (!joy) continue;
    await db.sharh.updateMany({
      where: { joyId: joy.id, baho: { lt: 4 } },
      data: { baho: 5, matn: "Juda yaxshi xizmat, vaqtida qabul qilishdi. Tavsiya qilaman." },
    });
  }
}

async function main() {
  // Vercel'da har yig'ishda chaqiriladi: baza to'la bo'lsa, mavjud ma'lumotlarga tegmaydi
  if (process.argv.includes("--agar-bosh") && (await db.joy.count()) > 0) {
    console.log("Bazada ma'lumot bor, test ma'lumotlari qayta yuklanmadi.");
    return;
  }
  console.log("Baza tozalanmoqda...");
  await db.tashrif.deleteMany();
  await db.sharh.deleteMany();
  await db.bronTarixi.deleteMany();
  await db.bron.deleteMany();
  await db.joy.deleteMany();

  const hozir = new Date();
  const bugun = toshkentHozir(hozir).sana;

  const joylar: { joy: Awaited<ReturnType<typeof joyYarat>>; k: JoyK }[] = [];
  for (const k of JOYLAR) joylar.push({ joy: await joyYarat(k, hozir), k });
  console.log(`${joylar.length} ta joy yaratildi`);

  // ---- Bronlar ----
  const ishlatilganKodlar = new Set<string>();
  const yangiKod = () => {
    let kod = bronKodi(rnd);
    while (ishlatilganKodlar.has(kod)) kod = bronKodi(rnd);
    ishlatilganKodlar.add(kod);
    return kod;
  };

  type BronReja = {
    joyIdx: number;
    sana: string;
    holat: Holat;
    ism?: string;
    tel?: string;
    sharh?: boolean;
    kechikkan?: boolean;
  };

  const rejalar: BronReja[] = [];
  const faolJoylar = joylar.map((j, i) => ({ ...j, i })).filter((j) => j.joy.faol);

  // O'tgan 21 kun
  for (let kun = -21; kun <= -1; kun++) {
    const sana = sanaQosh(bugun, kun);
    for (const j of faolJoylar) {
      const soni = j.k.tur === "MOYKA" ? oraliq(1, 4) : j.k.tur === "SERVIS" ? oraliq(0, 3) : oraliq(0, 1);
      for (let n = 0; n < soni; n++) {
        const r = rnd();
        let holat: Holat = "YAKUNLANDI";
        if (r > 0.9) holat = "BEKOR_QILINDI";
        else if (r > 0.84) holat = "KELMADI";
        else if (r > 0.78 && j.k.daraja === "SOROV") holat = "RAD_ETILDI";
        rejalar.push({ joyIdx: j.i, sana, holat, sharh: holat === "YAKUNLANDI" && rnd() < 0.6 });
      }
    }
  }
  // Bugun va kelgusi 5 kun
  for (let kun = 0; kun <= 5; kun++) {
    const sana = sanaQosh(bugun, kun);
    for (const j of faolJoylar) {
      const soni = j.k.tur === "MOYKA" ? oraliq(1, 3) : oraliq(0, 2);
      for (let n = 0; n < soni; n++) {
        let holat: Holat = "TASDIQLANDI";
        if (j.k.daraja === "SOROV") {
          const r = rnd();
          holat = r < 0.35 ? "KUTILMOQDA" : r < 0.45 ? "VAQT_TAKLIF_QILINDI" : "TASDIQLANDI";
        }
        rejalar.push({ joyIdx: j.i, sana, holat });
      }
    }
  }
  // Test mijozining bronlari (Mening bronlarim sahifasini ko'rsatish uchun)
  const idx = (slug: string) => joylar.findIndex((j) => j.joy.slug === slug);
  rejalar.push(
    { joyIdx: idx("toza-moyka"), sana: sanaQosh(bugun, -12), holat: "YAKUNLANDI", ism: TEST_ISM, tel: TEST_TELEFON, sharh: true },
    { joyIdx: idx("avto-doktor"), sana: sanaQosh(bugun, -4), holat: "YAKUNLANDI", ism: TEST_ISM, tel: TEST_TELEFON, sharh: false },
    { joyIdx: idx("kopik-moyka-24"), sana: sanaQosh(bugun, -7), holat: "BEKOR_QILINDI", ism: TEST_ISM, tel: TEST_TELEFON },
    { joyIdx: idx("aqua-car-wash"), sana: sanaQosh(bugun, 1), holat: "TASDIQLANDI", ism: TEST_ISM, tel: TEST_TELEFON },
    { joyIdx: idx("motor-pro-servis"), sana: sanaQosh(bugun, 2), holat: "VAQT_TAKLIF_QILINDI", ism: TEST_ISM, tel: TEST_TELEFON },
    { joyIdx: idx("lux-detailing-studio"), sana: sanaQosh(bugun, 3), holat: "KUTILMOQDA", ism: TEST_ISM, tel: TEST_TELEFON },
    // Hamkor javob bermagan (kechikkan) so'rov — admin panelida ko'rinadi
    { joyIdx: idx("oqtepa-moyka"), sana: sanaQosh(bugun, 1), holat: "KUTILMOQDA", kechikkan: true },
  );

  // Band vaqtlarni hisobga olish uchun joy+sana bo'yicha mavjud bronlar
  const mavjud = new Map<string, { vaqt: string; tugashVaqti: string; resursId: string | null }[]>();
  let bronSoni = 0;
  let sharhSoni = 0;

  for (const reja of rejalar) {
    const { joy, k } = joylar[reja.joyIdx];
    const xizmat = tanla(joy.xizmatlar.filter((x) => x.davomiylik <= 600 || rnd() < 0.2));
    const kalit = `${joy.id}|${reja.sana}`;
    const band = mavjud.get(kalit) ?? [];
    const jadval: JadvalJoy = {
      bronDarajasi: k.daraja,
      qadamDaqiqa: joy.qadamDaqiqa,
      ishVaqtlari: joy.ishVaqtlari,
      ajratilganVaqtlar: joy.ajratilganVaqtlar,
      resurslar: joy.resurslar,
    };
    const bugungiHozir = toshkentHozir(hozir);
    const hozirT = reja.sana < bugun ? { sana: reja.sana, daqiqa: 0 } : bugungiHozir;
    const variantlar = vaqtVariantlari({
      joy: jadval,
      davomiylik: xizmat.davomiylik,
      sana: reja.sana,
      bronlar: band,
      hozir: hozirT,
      minOldindan: reja.sana === bugun ? 30 : 0,
    }).filter((v) => v.bosh);
    if (!variantlar.length) continue;
    const v = tanla(variantlar);
    const tugash = tugashVaqti(jadval, reja.sana, v.vaqt, xizmat.davomiylik);
    band.push({ vaqt: v.vaqt, tugashVaqti: tugash, resursId: v.resursId });
    mavjud.set(kalit, band);

    const boshlanish = toshkentLahza(reja.sana, v.vaqt);
    const darhol = k.daraja !== "SOROV";
    // Bron qachon yaratilgan: o'tgan bronlar uchun 2–48 soat oldin; kelgusi uchun yaqinda
    let yaratilgan: Date;
    if (reja.holat === "KUTILMOQDA") {
      yaratilgan = new Date(hozir.getTime() - daq(reja.kechikkan ? oraliq(25, 50) : oraliq(1, 9)));
    } else if (reja.sana >= bugun) {
      yaratilgan = new Date(hozir.getTime() - daq(oraliq(30, 60 * 30)));
    } else {
      yaratilgan = new Date(boshlanish.getTime() - daq(oraliq(120, 60 * 48)));
    }
    const javobDaq = oraliq(2, 12) + (rnd() < 0.15 ? oraliq(10, 30) : 0);
    const javobBerilgan =
      k.daraja === "SOROV" && reja.holat !== "KUTILMOQDA" && reja.holat !== "BEKOR_QILINDI"
        ? new Date(Math.min(yaratilgan.getTime() + daq(javobDaq), hozir.getTime() - daq(1)))
        : null;

    const tarix: { holat: Holat; kim: string; izoh?: string; vaqt: Date }[] = [];
    if (darhol) tarix.push({ holat: "TASDIQLANDI", kim: "TIZIM", izoh: "Bo'sh vaqt band qilindi, darhol tasdiqlandi", vaqt: yaratilgan });
    else tarix.push({ holat: "KUTILMOQDA", kim: "MIJOZ", izoh: "Bron so'rovi yuborildi", vaqt: yaratilgan });

    let taklifSana: string | null = null;
    let taklifVaqt: string | null = null;
    let hamkorIzohi: string | null = null;

    switch (reja.holat) {
      case "KUTILMOQDA":
        break;
      case "VAQT_TAKLIF_QILINDI": {
        const kun = joy.ishVaqtlari[0];
        taklifSana = reja.sana;
        taklifVaqt = v.vaqt < "15:00" ? "16:00" : kun.ochilish;
        hamkorIzohi = "Bu vaqtda ustamiz band, shu vaqtda kela olasizmi?";
        tarix.push({ holat: "VAQT_TAKLIF_QILINDI", kim: "HAMKOR", izoh: hamkorIzohi, vaqt: javobBerilgan! });
        break;
      }
      case "RAD_ETILDI":
        hamkorIzohi = tanla(["Bu kunga ehtiyot qism yo'q", "Usta kasal, uzr", "Bu kun to'liq band"]);
        tarix.push({ holat: "RAD_ETILDI", kim: "HAMKOR", izoh: hamkorIzohi, vaqt: javobBerilgan! });
        break;
      case "BEKOR_QILINDI":
        tarix.push({ holat: "BEKOR_QILINDI", kim: "MIJOZ", izoh: "Rejalar o'zgardi", vaqt: new Date(yaratilgan.getTime() + daq(oraliq(20, 300))) });
        break;
      default:
        if (!darhol) tarix.push({ holat: "TASDIQLANDI", kim: "HAMKOR", vaqt: javobBerilgan! });
        if (reja.holat === "YAKUNLANDI") {
          tarix.push({ holat: "JARAYONDA", kim: "HAMKOR", izoh: "Mijoz keldi", vaqt: new Date(boshlanish.getTime() + daq(oraliq(0, 10))) });
          tarix.push({ holat: "YAKUNLANDI", kim: "HAMKOR", vaqt: new Date(boshlanish.getTime() + daq(xizmat.davomiylik)) });
        }
        if (reja.holat === "KELMADI") {
          tarix.push({ holat: "KELMADI", kim: "HAMKOR", vaqt: new Date(boshlanish.getTime() + daq(45)) });
        }
    }

    const ism = reja.ism ?? tanla(ISMLAR);
    const bron = await db.bron.create({
      data: {
        kod: yangiKod(),
        joyId: joy.id,
        xizmatId: xizmat.id,
        resursId: v.resursId,
        sana: reja.sana,
        vaqt: v.vaqt,
        tugashVaqti: tugash,
        mijozIsm: ism,
        mijozTelefon: reja.tel ?? telefon(),
        mashina: tanla(MASHINALAR),
        davlatRaqami: rnd() < 0.6 ? raqam() : null,
        izoh: rnd() < 0.2 ? tanla(["Tezroq bo'lsa yaxshi bo'lardi", "Oldindan qo'ng'iroq qiling", "Mashina oq rangda"]) : null,
        holat: reja.holat,
        darhol,
        taklifSana,
        taklifVaqt,
        hamkorIzohi,
        javobMuddati: darhol ? null : new Date(yaratilgan.getTime() + daq(15)),
        javobBerilgan,
        yaratilgan,
        tarix: { create: tarix },
      },
    });
    bronSoni++;

    if (reja.sharh) {
      const yaxshi = rnd() < 0.8;
      const baho = yaxshi ? (rnd() < 0.65 ? 5 : 4) : oraliq(2, 3);
      const pool = SHARHLAR[k.tur];
      await db.sharh.create({
        data: {
          bronId: bron.id,
          joyId: joy.id,
          baho,
          matn: tanla(yaxshi ? pool.yaxshi : pool.ortacha),
          mijozIsm: ism.split(" ")[0] + " " + ism.split(" ")[1][0] + ".",
          hamkorJavobi: rnd() < 0.3 ? (baho >= 4 ? "Rahmat! Yana kutib qolamiz." : "Uzr so'raymiz, kamchilikni tuzatamiz.") : null,
          yaratilgan: new Date(boshlanish.getTime() + daq(xizmat.davomiylik + oraliq(30, 60 * 20))),
        },
      });
      sharhSoni++;
    }
  }
  console.log(`${bronSoni} ta bron, ${sharhSoni} ta sharh yaratildi`);

  // Bir nechta joy mijozlar eng yuqori baholagan bo'lsin (4.7+): past baholar 5 ga ko'tariladi
  await yuqoriBaholanganQil(["usta-bahodir-servis", "aqua-car-wash", "polish-master"]);

  // ---- Tashriflar (30 kun) ----
  const korinadigan = faolJoylar.map((j) => j.joy);
  const tashriflar: { mehmonId: string; yol: string; joyId: string | null; yaratilgan: Date }[] = [];
  for (let kun = -29; kun <= 0; kun++) {
    const sana = sanaQosh(bugun, kun);
    const osish = 1 + (kun + 29) / 40; // asta-sekin o'sish
    const mehmonlar = Math.round(oraliq(35, 70) * osish * ([6, 7].includes(new Date(`${sana}T00:00:00Z`).getUTCDay() || 7) ? 1.3 : 1));
    for (let m = 0; m < mehmonlar; m++) {
      const mehmonId = `m_${sana}_${m}_${oraliq(1000, 9999)}`;
      let vaqtDaq = oraliq(8 * 60, 23 * 60);
      if (kun === 0) vaqtDaq = Math.min(vaqtDaq, toshkentHozir(hozir).daqiqa);
      const sahifalar = oraliq(1, 5);
      for (let s = 0; s < sahifalar; s++) {
        let yol = "/";
        let joyId: string | null = null;
        const r = rnd();
        if (s === 0) yol = r < 0.6 ? "/" : r < 0.85 ? "/joylar" : "";
        else yol = r < 0.25 ? "/joylar" : r < 0.3 ? "/taqqoslash" : "";
        if (!yol) {
          const j = tanla(korinadigan);
          yol = `/joylar/${j.slug}`;
          joyId = j.id;
        }
        const daqiqa = Math.min(vaqtDaq + s * 2, 23 * 60 + 59);
        const lahza = toshkentLahza(sana, `${String(Math.floor(daqiqa / 60)).padStart(2, "0")}:${String(daqiqa % 60).padStart(2, "0")}`);
        if (lahza > hozir) continue;
        tashriflar.push({ mehmonId, yol, joyId, yaratilgan: lahza });
      }
    }
  }
  for (let i = 0; i < tashriflar.length; i += 1000) {
    await db.tashrif.createMany({ data: tashriflar.slice(i, i + 1000) });
  }
  console.log(`${tashriflar.length} ta sahifa ko'rish yozildi`);
  console.log(`Test mijoz telefoni: ${TEST_TELEFON}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
