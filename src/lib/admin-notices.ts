import type { Notice, Prisma } from "@prisma/client";
import { publicNoticeWhere } from "@/lib/public-notices";
import type { DisplayStatus } from "@/lib/notice-presentation";

export { statusLabels, type DisplayStatus } from "@/lib/notice-presentation";

export function noticeStatus(notice: Pick<Notice, "status" | "expiresAt" | "publishAt">, now = new Date()): DisplayStatus {
  const published = notice.status === "ACTIVE" ||
    (notice.status === "SCHEDULED" && notice.publishAt && notice.publishAt <= now);
  if (published) return notice.expiresAt && notice.expiresAt <= now ? "EXPIRED" : "ACTIVE";
  return notice.status;
}

export function statusFilter(status: DisplayStatus, now = new Date(), scheduled = true): Prisma.NoticeWhereInput {
  if (!scheduled) return status === "EXPIRED" ? { id: { in: [] } } : { status };
  if (status === "ACTIVE") return publicNoticeWhere(now);
  if (status === "EXPIRED") return {
    expiresAt: { lte: now }, OR: [{ status: "ACTIVE" }, { status: "SCHEDULED", publishAt: { lte: now } }],
  };
  if (status === "SCHEDULED") return { status, OR: [{ publishAt: null }, { publishAt: { gt: now } }] };
  return { status };
}
