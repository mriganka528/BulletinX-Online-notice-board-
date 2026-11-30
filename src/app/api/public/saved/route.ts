import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { publicNoticeWhere } from "@/lib/public-notices";
import { hasPublishingFields, withPublishingFields } from "@/lib/notice-columns";
import { summaryFor } from "@/lib/notice-presentation";

export async function GET(request: Request) {
  const ids = [...new Set((new URL(request.url).searchParams.get("ids") ?? "").split(","))]
    .filter((id) => /^[\w-]{1,100}$/.test(id)).slice(0, 100);
  try {
    const scheduled = ids.length > 0 && await hasPublishingFields();
    const notices = ids.length ? await prismadb.notice.findMany({
      where: { id: { in: ids }, ...publicNoticeWhere(new Date(), scheduled) },
      select: { id: true, title: true, content: true, category: true, dateCreated: true, ...(scheduled && { publishAt: true as const }) },
    }) : [];
    return NextResponse.json(notices.map(withPublishingFields).map(({ id, title, content, category, dateCreated, publishAt }) =>
      ({ id, title, content: summaryFor(content), category, dateCreated: publishAt ?? dateCreated })), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ message: "Board unavailable" }, { status: 503 });
  }
}
