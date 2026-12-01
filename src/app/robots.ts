import type { MetadataRoute } from "next";
import { SAYT_URL } from "@/config/brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/hamkor", "/api", "/bron/", "/bron-qilish", "/profil", "/mening-bronlarim"] },
    sitemap: `${SAYT_URL}/sitemap.xml`,
  };
}
