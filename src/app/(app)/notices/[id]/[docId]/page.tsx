import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import PDFViewer from "@/components/PDFViewer";
import { Button } from "@/components/ui/button";
import { decodeFileName } from "@/components/board/notice-article";
import { attachmentUrl } from "@/lib/notice-presentation";
import { getPublicNotice } from "@/lib/public-notices";

export const metadata: Metadata = { title: "Notice attachment", robots: { index: false, follow: true } };

export default async function AttachmentPage({ params }: { params: Promise<{ id: string; docId: string }> }) {
  const { id, docId } = await params;
  const notice = await getPublicNotice(id);
  const url = notice && attachmentUrl(notice.noticeURL);
  if (!url || decodeFileName(url) !== docId) notFound();
  return <div className="page-wrap pt-8 sm:pt-12">
    <Button asChild variant="ghost" className="-ml-3 mb-4"><Link href={"/notices/" + encodeURIComponent(id)}><ArrowLeft /> Back to notice</Link></Button>
    <PDFViewer pdfUrl={url} />
  </div>;
}
