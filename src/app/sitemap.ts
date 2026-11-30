import type { MetadataRoute } from "next";
import prismadb from "@/lib/prismadb";
import { getSiteUrl } from "@/lib/site-url";
import { hasPublishingFields } from "@/lib/notice-columns";
import { publicNoticeWhere } from "@/lib/public-notices";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const notices = await hasPublishingFields().then((scheduled) => prismadb.notice.findMany({
    where: publicNoticeWhere(new Date(), scheduled), select: { id: true, dateUpdated: true },
    orderBy: [{ dateUpdated: "desc" }, { id: "desc" }], take: 49996,
  })).catch(() => []);
  return [
    ...["/", "/notices", "/about", "/newsletter"].map((path) => ({ url: base + path })),
    ...notices.map(({ id, dateUpdated }) => ({ url: base + "/notices/" + encodeURIComponent(id), lastModified: dateUpdated })),
  ];
}
