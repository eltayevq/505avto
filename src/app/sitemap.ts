import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SAYT_URL } from "@/config/brand";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const joylar = await db.joy.findMany({ where: { faol: true }, select: { slug: true, yangilangan: true } });
  const asosiy = ["", "/joylar", "/joylar?tur=SERVIS", "/joylar?tur=MOYKA", "/joylar?tur=DETAILING", "/hamkor-bolish", "/shartlar", "/maxfiylik"];
  return [
    ...asosiy.map((y) => ({ url: `${SAYT_URL}${y}`, changeFrequency: "daily" as const })),
    ...joylar.map((j) => ({ url: `${SAYT_URL}/joylar/${j.slug}`, lastModified: j.yangilangan, changeFrequency: "daily" as const })),
  ];
}
