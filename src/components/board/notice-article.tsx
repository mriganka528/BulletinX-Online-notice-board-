import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarDays, FileText, Pin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CategoryBadge } from "./notice-row";
import { BookmarkButton, ShareNotice } from "./notice-actions";
import { attachmentUrl, formatNoticeDate } from "@/lib/notice-presentation";
import type { BoardNotice } from "@/lib/public-notices";

export function NoticeArticle({ notice, workspace = false, children }: { notice: BoardNotice; workspace?: boolean; children?: React.ReactNode }) {
  const published = notice.publishAt ?? notice.dateCreated;
  const url = attachmentUrl(notice.noticeURL);
  const file = url && decodeFileName(url);
  const back = workspace ? "/admin/notices" : "/notices";
  return (
    <div className={workspace ? "" : "page-wrap pt-8 sm:pt-12"}>
      <Button variant="ghost" asChild className="-ml-3 mb-5"><Link href={back}><ArrowLeft /> {workspace ? "All notices" : "Back to notice board"}</Link></Button>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="shadow-none">
          <CardContent className="p-5 sm:p-9 lg:p-11">
            <article>
              <header className="border-b pb-6">
                <div className="mb-4 flex flex-wrap items-center gap-2.5">
                  <CategoryBadge category={notice.category} />
                  {notice.pinned && <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"><Pin className="size-3" /> Pinned</span>}
                  {notice.priority === "High" && <span className="text-xs font-semibold text-destructive">High priority</span>}
                </div>
                <h1 className="editorial break-words text-[clamp(2.35rem,6vw,4.4rem)] leading-[1.03]">{notice.title}</h1>
                <p className="mt-4 text-sm text-muted-foreground">
                  {workspace ? "Created" : "Posted"} <time dateTime={(workspace ? notice.dateCreated : published).toISOString()}>{formatNoticeDate(workspace ? notice.dateCreated : published)}</time>
                </p>
              </header>
              <div className="mt-6 whitespace-pre-wrap break-words text-base leading-[1.8] text-foreground sm:text-[1.06rem]">{notice.content}</div>
              {!workspace && <div className="mt-8 flex flex-wrap gap-2.5 border-t pt-5"><BookmarkButton id={notice.id} /><ShareNotice /></div>}
            </article>
          </CardContent>
        </Card>
        <aside aria-label="Notice information" className="space-y-4">
          {children}
          {notice.eventAt && <Card className="shadow-none"><CardContent className="space-y-2 p-5">
            <div className="flex items-center gap-2 font-semibold"><CalendarDays className="size-4" /> Event or deadline</div>
            <p className="text-sm text-muted-foreground"><time dateTime={notice.eventAt.toISOString()}>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(notice.eventAt)} UTC</time></p>
            {!workspace && <Button asChild variant="outline" size="sm" className="mt-2"><a href={"/notices/" + encodeURIComponent(notice.id) + "/calendar.ics"}>Add to calendar</a></Button>}
          </CardContent></Card>}
          {url && <Card className="shadow-none"><CardContent className="space-y-2 p-5">
            <div className="flex items-center gap-2 font-semibold"><FileText className="size-4" /> Attachment</div>
            <p className="break-all text-sm text-muted-foreground">{file}</p>
            <Button asChild variant="outline" size="sm" className="mt-2">
              {workspace ? <a href={url} rel="noopener noreferrer" target="_blank">Open attachment <ArrowUpRight /></a> :
                <Link href={"/notices/" + encodeURIComponent(notice.id) + "/" + encodeURIComponent(file || "attachment")}>Preview attachment <ArrowUpRight /></Link>}
            </Button>
          </CardContent></Card>}
        </aside>
      </div>
    </div>
  );
}

export function decodeFileName(url: string) {
  const filename = new URL(url).pathname.split("/").filter(Boolean).at(-1) || "attachment";
  try { return decodeURIComponent(filename).replaceAll("/", "_"); }
  catch { return filename; }
}
