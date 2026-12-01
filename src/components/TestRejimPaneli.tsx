import { db } from "@/lib/db";
import { joriyFoydalanuvchi } from "@/lib/testRejim";
import { RolAlmashtirgich } from "./RolAlmashtirgich";

/** Sayt tepasidagi "Test rejimi: Mijoz / Hamkor / Admin" paneli */
export async function TestRejimPaneli() {
  const f = await joriyFoydalanuvchi();
  const joylar = await db.joy.findMany({
    select: { id: true, nom: true, faol: true },
    orderBy: { nom: "asc" },
  });
  return <RolAlmashtirgich rol={f.rol} hamkorJoyId={f.hamkorJoyId} joylar={joylar} />;
}
