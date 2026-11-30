export const categoryLabels = {
  Academic: "Academic", FinalExam: "Final exams", ExamResults: "Exam results",
  Revaluation: "Revaluation", Events: "Events", StudentServices: "Student services",
  CampusLife: "Campus life", Sports: "Sports", Career: "Career",
  HealthAndWellness: "Health & wellness", Technology: "Technology",
  Library: "Library", Administrative: "Administrative",
} as const;

export type NoticeCategory = keyof typeof categoryLabels;

export const statusLabels = {
  ACTIVE: "Published", DRAFT: "Draft", SCHEDULED: "Scheduled", ARCHIVED: "Archived", EXPIRED: "Expired",
} as const;
export type DisplayStatus = keyof typeof statusLabels;

export function formatNoticeDate(date: Date | string, short = false) {
  return new Intl.DateTimeFormat("en", {
    month: "short", day: "numeric", ...(short ? {} : { year: "numeric" }), timeZone: "UTC",
  }).format(new Date(date));
}

export function summaryFor(content: string, length = 155) {
  const text = content.replace(/\s+/g, " ").trim();
  return text.length > length ? text.slice(0, length - 1).trimEnd() + "…" : text;
}

export function attachmentUrl(value: string) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

