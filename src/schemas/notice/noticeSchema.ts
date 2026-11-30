import { z } from "zod";
import { Status, Category, Priority } from "@prisma/client";
import { attachmentUrl } from "@/lib/notice-presentation";

const optionalTimestamp = z.string().datetime({ offset: true }).or(z.literal("")).default("");

export const noticeSchema = z.object({
  title: z.string().trim().min(3, "Enter at least 3 characters for the title.").max(200),
  content: z.string().trim().min(5, "Enter at least 5 characters for the notice.").max(50000),
  status: z.nativeEnum(Status),
  category: z.nativeEnum(Category),
  fileUrl: z.string().trim().max(2048).refine((value) => !value || attachmentUrl(value) !== null, "Enter a valid HTTP or HTTPS attachment URL.").default(""),
  priority: z.nativeEnum(Priority),
  pinned: z.boolean().default(false),
  publishAt: optionalTimestamp,
  expiresAt: optionalTimestamp,
  eventAt: optionalTimestamp,
}).superRefine(({ status, publishAt, expiresAt }, ctx) => {
  if (status === "SCHEDULED" && !publishAt) {
    ctx.addIssue({ code: "custom", path: ["publishAt"], message: "Choose a publication date and time." });
  }
  if (status === "SCHEDULED" && publishAt && expiresAt && new Date(expiresAt) <= new Date(publishAt)) {
    ctx.addIssue({ code: "custom", path: ["expiresAt"], message: "Expiry must be after publication." });
  }
});
