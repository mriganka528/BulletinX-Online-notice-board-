import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/sign-in", "/register-admin", "/forgot-password", "/reset-password", "/verify-email", "/reader"] },
    sitemap: base + "/sitemap.xml",
  };
}
