import Link from "next/link";
import { getWorkspaceContext } from "@/lib/workspaces";
import { notFound } from "next/navigation";
import { ArrowUpRight, Copy, Edit3 } from "lucide-react";
import { hasPublishingFields, noticeBaseSelect, publishingSelect, withPublishingFields } from "@/lib/notice-columns";
import prismadb from "@/lib/prismadb";
import { noticeStatus, statusLabels } from "@/lib/admin-notices";
import { NoticeArticle } from "@/components/board/notice-article";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DeleteNotice } from "./delete-notice";

export default async function AdminNoticePage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, workspace, publishing] = await Promise.all([params, getWorkspaceContext(), hasPublishingFields()]);
  if (!workspace) notFound();
  const row = await prismadb.notice.findUnique({ where: { id, ...workspace.noticeWhere }, select: { ...noticeBaseSelect, ...publishingSelect(publishing), admin: { select: { firstName: true, lastName: true } } } });
  if (!row) notFound();
  const notice = withPublishingFields(row);
  const state = noticeStatus(notice);
  const owner = notice.adminId === workspace.admin.id || workspace.canManageAllNotices;
  const encodedId = encodeURIComponent(id);

  return <NoticeArticle notice={notice} workspace>
    <Card className="shadow-none"><CardContent className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Publishing</h2><Badge variant={state === "ACTIVE" ? "secondary" : "outline"}>{statusLabels[state]}</Badge></div>
      <p className="text-sm text-muted-foreground">Author {notice.admin.firstName} {notice.admin.lastName}</p>
      {notice.status === "SCHEDULED" && notice.publishAt && <p className="text-sm text-muted-foreground">Publish time <time dateTime={notice.publishAt.toISOString()}>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(notice.publishAt)} UTC</time></p>}
      <div className="grid gap-2 border-t pt-4">
        {owner && <Button asChild><Link href={"/admin/content/update/" + encodedId}><Edit3 /> Edit notice</Link></Button>}
        <Button asChild variant="outline"><Link href={"/admin/content?duplicate=" + encodedId}><Copy /> Duplicate notice</Link></Button>
        {state === "ACTIVE" && <Button asChild variant="outline"><Link href={"/notices/" + encodedId}>View public notice <ArrowUpRight /></Link></Button>}
        {owner && <DeleteNotice id={id} />}
      </div>
    </CardContent></Card>
  </NoticeArticle>;
}
