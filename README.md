# 505 Avto — avtoservis va moyka bron qilish platformasi (MVP, test rejimi)

Toshkentdagi avtoservis, moyka va detailing joylarini taqqoslash va bo'sh vaqtni band qilish.
Brend nomi `src/config/brand.ts` dagi `BRAND_NAME` da.

## Ishga tushirish

Kerak: Node.js 20+ va PostgreSQL.

```bash
npm install
cp .env.example .env   # DATABASE_URL ni o'z PostgreSQL bazangizga moslang
npm run db:reset   # bazani yaratadi va test ma'lumotlari bilan to'ldiradi
npm run dev        # http://localhost:3000
```

Testlar: `npm test`

## Vercel'ga joylash

1. Vercel'da GitHub reposini import qiling (Framework: Next.js, sozlamalarni o'zgartirmang).
2. Loyihada **Storage → Create Database → Neon (Postgres)** ni tanlab, loyihaga ulang —
   `DATABASE_URL` avtomatik qo'shiladi.
3. **Deployments → Redeploy**. Yig'ishda `scripts/vercel-build.mjs` jadvallarni yaratadi va
   baza bo'sh bo'lsa test ma'lumotlarini yuklaydi (keyingi yig'ishlarda ma'lumotlarga tegmaydi).

Har `main` ga push qilinganda Vercel saytni avtomatik yangilaydi.

## Kirish (SMS)

Foydalanuvchi telefon raqamini kiritadi, unga 6 xonali kod keladi (5 daqiqa amal qiladi, 5 ta urinish,
1 daqiqada bitta, soatiga 5 ta kod). Sessiya 60 kun, httpOnly cookie; bazada faqat token va kod xeshlari saqlanadi.

- **Mijoz** — har qanday kirgan foydalanuvchi. Bron faqat kirib (raqam tasdiqlanib) qilinadi; bronni faqat egasi boshqaradi.
- **Hamkor** — admin joy sahifasida «Hamkor telefonlari» maydoniga yozgan raqam(lar).
- **Admin** — `ADMIN_TELEFONLAR` dagi raqam(lar). `ADMIN_PAROL` o'rnatilsa, admin panelga parol bilan ham kiriladi.

| O'zgaruvchi | Vazifasi |
|---|---|
| `ADMIN_TELEFONLAR` | Admin raqamlari, vergul bilan: `+998 90 123 45 67, +998 91 ...` |
| `ADMIN_PAROL` | Admin paneli paroli. SMS test rejimida **majburiy** (aks holda admin panel yopiq) |
| `ESKIZ_EMAIL`, `ESKIZ_PAROL` | Eskiz.uz hisobi. Bo'lmasa — test rejimi: kod SMS o'rniga ekranda chiqadi |
| `ESKIZ_YUBORUVCHI` | Eskiz'dagi jo'natuvchi nomi (standart: `4546`) |
| `SESSIYA_SIRI` | Ixtiyoriy: kod va token xeshlari uchun maxfiy kalit |

Eskiz'da SMS shabloni: `505 Avto: kirish kodi %d. Kodni hech kimga bermang.`

## Bron darajalari

| Daraja | Mantiq |
|---|---|
| `SOROV` | Mijoz istalgan vaqtni so'raydi, hamkor 15 daqiqa ichida Qabul / Rad / Boshqa vaqt taklif qiladi |
| `AJRATILGAN` | Hamkor belgilagan vaqtlar (sig'im bilan), bron darhol tasdiqlanadi |
| `TOLIQ` | Ish soatlari + bokslar/ustalar; tizim xizmat davomiyligi bo'yicha bo'sh vaqtni hisoblaydi, bron darhol tasdiqlanadi |

Mantiq: `src/lib/bron/vaqtlar.ts` (bo'sh vaqtlar), `src/lib/bron/holat.ts` (holat o'tishlari).
Ruxsatlar: `src/lib/testRejim.ts` — haqiqiy login qo'shilganda faqat shu fayl almashtiriladi.

## Tuzilma

- `src/app/(sayt)` — mijoz sahifalari
- `src/app/hamkor` — hamkor paneli
- `src/app/admin` — admin paneli (statistika, joylar, bronlar, sharhlar, mijozlar)
- `src/actions` — server amallari
- `prisma/schema.prisma`, `prisma/seed.ts` — ma'lumotlar modeli va test ma'lumotlari
