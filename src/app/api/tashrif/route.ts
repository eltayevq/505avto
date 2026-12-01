import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { ROL_COOKIE } from "@/lib/testRejim";

/** Mijoz sahifalarini ko'rishni yozib boradi (admin statistikasi uchun) */
export async function POST(req: Request) {
  try {
    const rol = (await cookies()).get(ROL_COOKIE)?.value;
    // Test rejimida hamkor va admin ko'rishlari statistikani buzmasin
    if (rol === "ADMIN" || rol === "HAMKOR") return new Response(null, { status: 204 });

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
