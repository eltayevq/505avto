import { boshVaqtlarniHisobla } from "@/lib/sorovlar/bronlar";
import { isSana } from "@/lib/vaqt";

/** GET /api/vaqtlar?joyId=..&xizmatId=..&sana=YYYY-MM-DD — bron formasi uchun bo'sh vaqtlar */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const joyId = u.searchParams.get("joyId") ?? "";
  const xizmatId = u.searchParams.get("xizmatId") ?? "";
  const sana = u.searchParams.get("sana") ?? "";
  if (!joyId || !xizmatId || !isSana(sana)) {
    return Response.json({ xato: "Noto'g'ri so'rov" }, { status: 400 });
  }
  const vaqtlar = await boshVaqtlarniHisobla(joyId, xizmatId, sana);
  return Response.json({ vaqtlar }, { headers: { "cache-control": "no-store" } });
}
