# Avtoservis va moyka bron qilish platformasi (MVP, test rejimi)

Toshkentdagi avtoservis, moyka va detailing joylarini taqqoslash va bo'sh vaqtni band qilish.
Brend nomi `src/config/brand.ts` dagi `BRAND_NAME` da (hozircha "LOGO").

## Ishga tushirish

```bash
npm install
cp .env.example .env
npm run db:reset   # bazani yaratadi va test ma'lumotlari bilan to'ldiradi
npm run dev        # http://localhost:3000
```

Testlar: `npm test`

## Test rejimi

Login yo'q. Sayt tepasidagi panelda **Mijoz / Hamkor / Admin** rolini tanlang;
Hamkor rolida qaysi joy nomidan ishlashni tanlaysiz. Test mijoz telefoni: `+998 90 000 00 01`.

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
