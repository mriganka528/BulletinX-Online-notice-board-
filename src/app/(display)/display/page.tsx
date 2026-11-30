import type { Metadata } from "next";
import { getDisplayNotices } from "@/lib/public-notices";
import { formatNoticeDate, summaryFor } from "@/lib/notice-presentation";
import { CampusDisplay } from "./campus-display";

export const metadata: Metadata = { title: "Notice display", robots: { index: false, follow: true } };
export const dynamic = "force-dynamic";

export default async function DisplayPage() {
  const notices = await getDisplayNotices().catch(() => null);
  const cards = (notices ?? []).map((notice) => ({
    id: notice.id, title: notice.title, category: notice.category, pinned: notice.pinned,
    priority: notice.priority, description: summaryFor(notice.content, 250),
    date: formatNoticeDate(notice.eventAt ?? notice.publishAt ?? notice.dateCreated),
    event: Boolean(notice.eventAt),
  }));

  return <CampusDisplay notices={cards} unavailable={notices === null} />;
}
