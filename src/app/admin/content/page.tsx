import Link from "next/link";
import { getWorkspaceContext } from "@/lib/workspaces";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hasPublishingFields, noticeBaseSelect, publishingSelect, withPublishingFields } from "@/lib/notice-columns";
import prismadb from "@/lib/prismadb";
import { WorkspaceHeading } from "../components/WorkspaceHeading";
import { NoticeEditor } from "../components/NoticeEditor";
import { notFound, redirect } from "next/navigation";

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ duplicate?: string }> }) {
  const [{ duplicate }, publishing, workspace] = await Promise.all([searchParams, hasPublishingFields(), getWorkspaceContext()]);
  if (!workspace) redirect("/sign-in");
  const row = typeof duplicate === "string" ? await prismadb.notice.findUnique({ where: { id: duplicate, ...workspace.noticeWhere }, select: { ...noticeBaseSelect, ...publishingSelect(publishing) } }) : null;
  const notice = row ? withPublishingFields(row) : null;
  if (duplicate && !notice) notFound();
  return <>
    <WorkspaceHeading title={notice ? "Duplicate notice" : "New notice"} description={notice ? "Start a new draft using the original notice as a template." : "Write, preview, and publish an update for the public board."}>
      <Button asChild variant="outline"><Link href="/admin/notices"><ArrowLeft /> All notices</Link></Button>
    </WorkspaceHeading>
    <NoticeEditor workspaceTeamId={workspace.selected?.id ?? ""} publishing={publishing} key={notice?.id || "new"} notice={notice ?? undefined} duplicate={Boolean(notice)} />
  </>;
}
