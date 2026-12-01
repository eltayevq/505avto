// Vercel'da yig'ish: jadvallarni yaratadi/yangilaydi, baza bo'sh bo'lsa test ma'lumotlarini yuklaydi, so'ng Next.js'ni yig'adi.
import { execSync } from "node:child_process";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error(
    "\nDATABASE_URL topilmadi. Vercel loyihasida Storage → Neon (Postgres) bazasini ulang va qayta Deploy qiling.\n",
  );
  process.exit(1);
}
// Jadval o'zgarishlari uchun to'g'ridan-to'g'ri (pooler'siz) ulanish afzal
const toliq = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || url;
const ishla = (buyruq, env = {}) => execSync(buyruq, { stdio: "inherit", env: { ...process.env, ...env } });

ishla("npx prisma db push --skip-generate", { DATABASE_URL: toliq });
ishla("npx tsx prisma/seed.ts --agar-bosh", { DATABASE_URL: toliq });
ishla("npx next build");
