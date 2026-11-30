import Link from "next/link";
import { getWorkspaceContext } from "@/lib/workspaces";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { hasPublishingFields, noticeBaseSelect, publishingSelect, withPublishingFields } from "@/lib/notice-columns";
import prismadb from "@/lib/prismadb";
import { Button } from "@/components/ui/button";
import { NoticeEditor } from "../../../components/NoticeEditor";
import { WorkspaceHeading } from "../../../components/WorkspaceHeading";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, workspace, publishing] = await Promise.all([params, getWorkspaceContext(), hasPublishingFields()]);
  if (!workspace) notFound();
  const row = await prismadb.notice.findUnique({ where: { id, ...workspace.noticeWhere, ...(!workspace.canManageAllNotices && { adminId: workspace.admin.id }) }, select: { ...noticeBaseSelect, ...publishingSelect(publishing) } });
  if (!row) notFound();
  const notice = withPublishingFields(row);
  return <>
    <WorkspaceHeading title="Edit notice" description="Update the message, attachment, or publishing settings.">
      <Button asChild variant="outline"><Link href={"/admin/notices/" + encodeURIComponent(id)}><ArrowLeft /> Back to notice</Link></Button>
    </WorkspaceHeading>
    <NoticeEditor workspaceTeamId={workspace.selected?.id ?? ""} publishing={publishing} key={id} notice={notice} />
  </>;
}
