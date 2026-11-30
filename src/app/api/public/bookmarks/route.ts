import { getReaderIdentity } from "@/lib/reader";
import { NextResponse } from "next/server";
import { z } from "zod";
import { clerkConfigured } from "@/lib/identity-config";
import { withPublishingFields, hasPublishingFields } from "@/lib/notice-columns";
import { publicNoticeWhere } from "@/lib/public-notices";
import { summaryFor } from "@/lib/notice-presentation";
import prisma from "@/lib/prismadb";
import { hasWorkspaceSchema } from "@/lib/workspaces";

const headers = { "Cache-Control": "private, no-store" };
const noticeId = z.string().min(1).max(100).regex(/^[\w-]+$/);
const change = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), id: noticeId }),
  z.object({ action: z.literal("remove"), id: noticeId }),
  z.object({ action: z.literal("import"), ids: z.array(noticeId).max(100) }),
]);

async function readerId() {
  return (await getReaderIdentity())?.id ?? null;
}

async function savedNotices(reader: string) {
  const publishing = await hasPublishingFields();
  const connection = await prisma.savedNotice.findMany({
    where: { readerId: reader },
    orderBy: [{ createdAt: "desc" }, { noticeId: "asc" }], take: 100,
    select: { noticeId: true },
  });
  const ids = connection.map((row) => row.noticeId);
  const notices = ids.length ? await prisma.notice.findMany({
    where: { id: { in: ids }, ...publicNoticeWhere(new Date(), publishing) },
    select: { id: true, title: true, content: true, category: true, dateCreated: true, ...(publishing && { publishAt: true as const }) },
  }) : [];
  const visible = new Map(notices.map(withPublishingFields).map(({ id, title, content, category, publishAt, dateCreated }) => [
    id, { title, content: summaryFor(content, 190), category, date: (publishAt ?? dateCreated).toISOString() },
  ]));
  return ids.map((id) => ({ id, notice: visible.get(id) ?? null }));
}

export async function GET() {
  try {
    const reader = await readerId();
    if (!reader) return NextResponse.json({ status: clerkConfigured() ? "guest" : "unavailable", entries: [] }, { headers });
    if (!await hasWorkspaceSchema()) return NextResponse.json({ status: "pending", entries: [] }, { headers });
    return NextResponse.json({ status: "synced", entries: await savedNotices(reader) }, { headers });
  } catch (error) {
    console.error("Could not read saved notices", error);
    return NextResponse.json({ status: "error", entries: [] }, { headers, status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const reader = await readerId();
    if (!reader) return NextResponse.json({ message: "Sign in to save notices." }, { status: 401, headers });
    if (!await hasWorkspaceSchema()) return NextResponse.json({ message: "Bookmark sync is awaiting the database update." }, { status: 503, headers });
    const parsed = change.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ message: "Invalid bookmark request." }, { status: 400, headers });
    const action = parsed.data;
    if (action.action === "remove") {
      await prisma.savedNotice.deleteMany({ where: { readerId: reader, noticeId: action.id } });
    } else {
      const publishing = await hasPublishingFields();
      const requested = action.action === "save" ? [action.id] : [...new Set(action.ids)];
      const result = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${reader})) IS NULL AS locked`;
        const visible = await tx.notice.findMany({
          where: { id: { in: requested }, ...publicNoticeWhere(new Date(), publishing) }, select: { id: true },
        });
        if (action.action === "save" && !visible.length) return { status: 404, message: "This notice is no longer public." };
        const existing = await tx.savedNotice.findMany({ where: { readerId: reader }, select: { noticeId: true } });
        const savedIds = new Set(existing.map((item) => item.noticeId));
        const ids = new Set(visible.map((item) => item.id));
        const pending = requested.filter((id) => ids.has(id) && !savedIds.has(id));
        if (existing.length + pending.length > 100) return { status: 409, message: "You can save up to 100 notices. Remove some before adding more." };
        if (pending.length) await tx.savedNotice.createMany({
          data: pending.map((noticeId) => ({ readerId: reader, noticeId })), skipDuplicates: true,
        });
        return null;
      });
      if (result) return NextResponse.json({ message: result.message }, { status: result.status, headers });
    }
    return NextResponse.json({ status: "synced", entries: await savedNotices(reader) }, { headers });
  } catch (error) {
    console.error("Could not update saved notices", error);
    return NextResponse.json({ message: "Could not update your saved notices." }, { status: 503, headers });
  }
}
