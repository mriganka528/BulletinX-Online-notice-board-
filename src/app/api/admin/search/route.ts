import { NextResponse } from "next/server";
import { getWorkspaceContext } from "@/lib/workspaces";
import { noticeStatus } from "@/lib/admin-notices";
import { hasPublishingFields, publishingSelect, withPublishingFields } from "@/lib/notice-columns";
import { statusLabels } from "@/lib/notice-presentation";
import prisma from "@/lib/prismadb";

export async function GET(request: Request) {
  try {
    const workspace = await getWorkspaceContext();
    if (!workspace) return NextResponse.json([], { status: 401 });
    const query = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 120);
    if (!query) return NextResponse.json([]);

    const publishing = await hasPublishingFields();
    const rows = await prisma.notice.findMany({
      where: { ...workspace.noticeWhere, OR: [
        { title: { contains: query, mode: "insensitive" } },
        { content: { contains: query, mode: "insensitive" } },
      ] },
      select: { id: true, title: true, status: true, category: true, ...publishingSelect(publishing) },
      orderBy: [{ dateUpdated: "desc" }, { id: "desc" }],
      take: 6,
    });
    const results = rows.map((row) => ({
      id: row.id, title: row.title, category: row.category,
      detail: statusLabels[noticeStatus(withPublishingFields(row))],
    }));
    return NextResponse.json(results, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Workspace notice search failed", error);
    return NextResponse.json([], { status: 503 });
  }
}
