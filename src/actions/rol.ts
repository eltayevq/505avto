"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { HAMKOR_JOY_COOKIE, MIJOZ_TEL_COOKIE, ROL_COOKIE } from "@/lib/testRejim";
import { isRol } from "@/lib/turlar";
import { telefonNormal } from "@/lib/format";

const YIL = 60 * 60 * 24 * 365;

export async function rolniTanla(formData: FormData) {
  const rol = formData.get("rol");
  if (!isRol(rol)) return;
  const c = await cookies();
  c.set(ROL_COOKIE, rol, { path: "/", maxAge: YIL, sameSite: "lax" });

  if (rol === "HAMKOR") {
    let joyId = String(formData.get("joyId") || c.get(HAMKOR_JOY_COOKIE)?.value || "");
    const joy = joyId ? await db.joy.findUnique({ where: { id: joyId } }) : null;
    if (!joy) {
      const birinchi = await db.joy.findFirst({ orderBy: { nom: "asc" } });
      joyId = birinchi?.id ?? "";
    }
    if (joyId) c.set(HAMKOR_JOY_COOKIE, joyId, { path: "/", maxAge: YIL, sameSite: "lax" });
  }

  const qayerga = String(formData.get("qayerga") || "");
  if (qayerga.startsWith("/")) redirect(qayerga);
  redirect(rol === "ADMIN" ? "/admin" : rol === "HAMKOR" ? "/hamkor" : "/");
}

export async function hamkorJoyiniTanla(joyId: string) {
  const joy = await db.joy.findUnique({ where: { id: joyId } });
  if (!joy) return;
  const c = await cookies();
  c.set(ROL_COOKIE, "HAMKOR", { path: "/", maxAge: YIL, sameSite: "lax" });
  c.set(HAMKOR_JOY_COOKIE, joyId, { path: "/", maxAge: YIL, sameSite: "lax" });
  redirect("/hamkor");
}

/** Mijoz o'z bronlarini ko'rish uchun telefon raqamini kiritadi */
export async function mijozTelefoniniSaqla(_: unknown, formData: FormData) {
  const tel = telefonNormal(String(formData.get("telefon") || ""));
  if (!tel) return { xato: "Telefon raqami noto'g'ri. Masalan: +998 90 123 45 67" };
  const c = await cookies();
  c.set(MIJOZ_TEL_COOKIE, tel, { path: "/", maxAge: YIL, sameSite: "lax" });
  const qayerga = String(formData.get("qayerga") || "");
  redirect(qayerga.startsWith("/") ? qayerga : "/mening-bronlarim");
}

export async function mijozTelefoniniUnut() {
  const c = await cookies();
  c.delete(MIJOZ_TEL_COOKIE);
  redirect("/mening-bronlarim");
}
