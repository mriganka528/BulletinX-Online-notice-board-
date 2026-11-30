import type { Notice } from "@prisma/client";
import type { z } from "zod";
import { noticeSchema } from "@/schemas/notice/noticeSchema";

export function parseNoticeForm(form: FormData, scheduled = true) {
  const get = (key: string) => form.get(key)?.toString().trim() ?? "";
  const state = get("status").toUpperCase();
  const result = noticeSchema.safeParse({
    title: get("title"), content: get("content"), status: state === "SCHEDULED" && !scheduled ? "DRAFT" : state,
    category: get("category"), fileUrl: get("fileUrl"), priority: get("priority"),
    pinned: get("pinned") === "true", publishAt: get("publishAt"),
    expiresAt: get("expiresAt"), eventAt: get("eventAt"),
  });
  if (result.success && state === "SCHEDULED" && !scheduled) result.data.status = "SCHEDULED";
  return result;
}

export function noticeValues(data: z.output<typeof noticeSchema>, existing?: Pick<Notice, "status" | "publishAt" | "dateCreated">, scheduled = true) {
  const { fileUrl, publishAt, expiresAt, eventAt, pinned, ...fields } = data;
  const now = new Date();
  const oldPublication = existing?.publishAt ?? existing?.dateCreated;
  const published = existing?.status === "ACTIVE" ||
    (existing?.status === "SCHEDULED" && existing.publishAt && existing.publishAt <= now);
  return {
    ...fields,
    noticeURL: fileUrl,
    ...(scheduled && {
    publishAt: fields.status === "SCHEDULED" ? new Date(publishAt) : fields.status === "ACTIVE" ? (published ? oldPublication ?? now : now) : null,
    expiresAt: expiresAt ? new Date(expiresAt) : null,
    eventAt: eventAt ? new Date(eventAt) : null,
    pinned,
    }),
  };
}
