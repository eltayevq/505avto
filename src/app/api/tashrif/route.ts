import { db } from "@/lib/db";
import { joriyFoydalanuvchi } from "@/lib/auth";

/** Mijoz sahifalarini ko'rishni yozib boradi (admin statistikasi uchun) */
export async function POST(req: Request) {
  try {
    // Hamkor va admin ko'rishlari statistikani buzmasin
    const f = await joriyFoydalanuvchi();
    if (f.adminRaqam || f.hamkorJoylari.length) return new Response(null, { status: 204 });

    const body = await req.json().catch(() => null);
    const mehmonId = typeof body?.mehmonId === "string" ? body.mehmonId.slice(0, 64) : "";
    const yol = typeof body?.yol === "string" ? body.yol.slice(0, 200) : "";
    if (!mehmonId || !yol.startsWith("/")) return new Response(null, { status: 400 });

    let joyId: string | null = null;
    const m = yol.match(/^\/joylar\/([^/?#]+)/);
    if (m) {
      const joy = await db.joy.findUnique({ where: { slug: decodeURIComponent(m[1]) }, select: { id: true } });
      joyId = joy?.id ?? null;
    }
    await db.tashrif.create({ data: { mehmonId, yol, joyId } });
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error(e);
    return new Response(null, { status: 500 });
  }
}
