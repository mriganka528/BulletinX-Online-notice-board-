import { getFeedNotices } from "@/lib/public-notices";
import { getSiteUrl } from "@/lib/site-url";
import { summaryFor } from "@/lib/notice-presentation";

export const revalidate = 30;

function xml(value: string) {
  return value.replace(/[<>&"']/g, (character) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[character] ?? character);
}

export async function GET() {
  const base = getSiteUrl();
  try {
    const notices = await getFeedNotices(40);
    const items = notices.map((item) => {
      const url = xml(base + "/notices/" + encodeURIComponent(item.id));
      return "<item><title>" + xml(item.title) + "</title><link>" + url + "</link><guid>" + url +
        "</guid><description>" + xml(summaryFor(item.content, 450)) + "</description><pubDate>" +
        (item.publishAt ?? item.dateCreated).toUTCString() + "</pubDate></item>";
    }).join("");
    const body = '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>BulletinX</title><link>' +
      xml(base) + '</link><description>Campus notices and announcements</description><atom:link href="' + xml(base + "/feed.xml") +
      '" rel="self" type="application/rss+xml"/>' + items + "</channel></rss>";
    return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
  } catch {
    return new Response("The notice feed is temporarily unavailable.", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
