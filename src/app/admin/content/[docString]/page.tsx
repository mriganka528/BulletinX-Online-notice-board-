import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import PDFViewer from "@/components/PDFViewer";
import { Button } from "@/components/ui/button";
import { attachmentUrl } from "@/lib/notice-presentation";
import { decodeFileName } from "@/components/board/notice-article";
import { getWorkspaceContext } from "@/lib/workspaces";
import prisma from "@/lib/prismadb";

export default async function LegacyDocumentPage({ params }: { params: Promise<{ docString: string }> }) {
  const [{ docString }, workspace] = await Promise.all([params, getWorkspaceContext()]);
  if (!workspace || !docString || docString.length > 300) notFound();

  const names = [...new Set([docString, encodeURIComponent(docString)])];
  const candidates = await prisma.notice.findMany({
    where: {
      ...workspace.noticeWhere,
      OR: names.flatMap((name) => [
        { noticeURL: { endsWith: "/" + name } },
        { noticeURL: { contains: "/" + name + "?" } },
      ]),
    },
    select: { id: true, noticeURL: true }, take: 20,
  });
  const match = candidates.find(({ noticeURL }) => {
    const url = attachmentUrl(noticeURL);
    return url && decodeFileName(url) === docString;
  });
  if (!match) notFound();

  return <>
    <Button asChild variant="ghost" className="-ml-3 mb-4"><Link href={"/admin/notices/" + encodeURIComponent(match.id)}><ArrowLeft /> Back to notice</Link></Button>
    <PDFViewer pdfUrl={match.noticeURL} />
  </>;
}
