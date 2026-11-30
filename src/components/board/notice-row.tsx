import Link from "next/link";
import { ArrowUpRight, CalendarDays, Pin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { BookmarkButton } from "./notice-actions";
import { categoryLabels, formatNoticeDate, summaryFor } from "@/lib/notice-presentation";
import type { BoardNotice } from "@/lib/public-notices";
import { cn } from "@/lib/utils";

const colors: Partial<Record<BoardNotice["category"], string>> = {
  FinalExam: "bg-[#f7e8d6] text-[#753f22] dark:bg-[#453124] dark:text-[#ffdbb6]",
  ExamResults: "bg-[#f7e8d6] text-[#753f22] dark:bg-[#453124] dark:text-[#ffdbb6]",
  Events: "bg-[#eadffe] text-[#52346e] dark:bg-[#4b335e] dark:text-[#f1ddfd]",
  Career: "bg-[#ede7f5] text-[#594273] dark:bg-[#382e49] dark:text-[#ead6ff]",
  Library: "bg-[#e2ebef] text-[#354f63] dark:bg-[#263a45] dark:text-[#cee7f6]",
};

export function CategoryBadge({ category }: { category: BoardNotice["category"] }) {
  return <Badge variant="secondary" className={cn("rounded-md border-transparent px-2.5 py-0.5 shadow-none", colors[category])}>
    {categoryLabels[category]}
  </Badge>;
}

export function NoticeRow({ notice, card = false }: { notice: BoardNotice; card?: boolean }) {
  const published = notice.publishAt ?? notice.dateCreated;
  const contents = (
    <article className={cn("group relative flex gap-3", card
      ? "h-full min-h-56 flex-col p-4 sm:p-5"
      : "items-start justify-between border-b py-5 last:border-b-0 sm:gap-5 sm:py-6")}>
      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <CategoryBadge category={notice.category} />
          <time dateTime={published.toISOString()} className="text-xs text-muted-foreground">{formatNoticeDate(published)}</time>
          {notice.pinned && <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"><Pin className="size-3" /> Pinned</span>}
          {notice.priority === "High" && <span className="text-xs font-semibold text-destructive">High priority</span>}
        </div>
        <h3 className="break-words text-[1.12rem] font-semibold leading-snug tracking-tight sm:text-[1.25rem]">
          <Link href={"/notices/" + encodeURIComponent(notice.id)}
            className="underline-offset-4 after:absolute after:inset-0 hover:underline">{notice.title}</Link>
        </h3>
        <p className={cn("mt-1.5 break-words text-sm leading-relaxed text-muted-foreground", card ? "line-clamp-3" : "line-clamp-2")}>
          {summaryFor(notice.content, card ? 240 : 175)}
        </p>
        {notice.eventAt && <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <CalendarDays className="size-3.5" /> {formatNoticeDate(notice.eventAt)}
        </span>}
      </div>
      <div className={cn("flex items-center gap-1", card && "mt-auto justify-between border-t pt-2")}>
        {card && <span aria-hidden className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          Read notice <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>}
        <div className="relative z-10"><BookmarkButton id={notice.id} compact /></div>
        {!card && <ArrowUpRight aria-hidden className="hidden size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:block" />}
      </div>
    </article>
  );

  return card ? <Card className="overflow-hidden shadow-none transition-colors hover:border-primary/40">{contents}</Card> : contents;
}
