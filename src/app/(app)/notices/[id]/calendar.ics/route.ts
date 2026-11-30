import { getPublicNotice } from "@/lib/public-notices";
import { summaryFor } from "@/lib/notice-presentation";
import { getSiteUrl } from "@/lib/site-url";

const date = (value: Date) => value.toISOString().replace(/[:-]|\.\d{3}/g, "");
const escapeText = (value: string) => value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([;,])/g, "\\$1");

function fold(line: string) {
  const encoder = new TextEncoder();
  const segments: string[] = [];
  let part = "";
  let size = 0;
  for (const character of line) {
    const length = encoder.encode(character).length;
    if (size + length > 75) {
      segments.push(part);
      part = " ";
      size = 1;
    }
    part += character;
    size += length;
  }
  return [...segments, part].join("\r\n");
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let notice;
  try {
    notice = await getPublicNotice(id);
  } catch {
    return new Response("Notice temporarily unavailable", { status: 503 });
  }
  if (!notice?.eventAt) return new Response("Event or deadline not found", { status: 404 });
  const base = getSiteUrl();
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BulletinX//Notice Board//EN", "BEGIN:VEVENT",
    "UID:" + encodeURIComponent(id) + "@" + new URL(base).hostname,
    "DTSTAMP:" + date(notice.dateUpdated), "DTSTART:" + date(notice.eventAt),
    "SUMMARY:" + escapeText(notice.title), "DESCRIPTION:" + escapeText(summaryFor(notice.content, 450)),
    "URL:" + base + "/notices/" + encodeURIComponent(id), "END:VEVENT", "END:VCALENDAR",
  ];
  return new Response(lines.map(fold).join("\r\n") + "\r\n", { headers: {
    "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="bulletinx-notice.ics"', "X-Robots-Tag": "noindex",
  } });
}
