import { ArrowUpRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { attachmentUrl } from "@/lib/notice-presentation";
import { decodeFileName } from "@/components/board/notice-article";

export default function PDFViewer({ pdfUrl }: { pdfUrl: string }) {
  const url = attachmentUrl(pdfUrl);
  if (!url) return <p className="text-muted-foreground">Attachment unavailable.</p>;
  const filename = decodeFileName(url);
  const isImage = /\.(jpe?g|png|webp|gif|avif)$/i.test(filename);
  const isPdf = /\.pdf$/i.test(filename);
  return (
    <Card className="overflow-hidden shadow-none">
      <CardContent className="p-0">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b p-4 sm:px-6">
          <h1 className="inline-flex min-w-0 items-center gap-2 break-all text-base font-semibold"><FileText className="size-5 shrink-0" /> {filename}</h1>
          <Button asChild variant="outline"><a href={url} rel="noopener noreferrer" target="_blank">Open original <ArrowUpRight /></a></Button>
        </header>
        <div className="bg-muted p-3 sm:p-5">
          {isImage ? (
            // User-uploaded images are sized by the document surface.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={filename} className="mx-auto max-h-[75vh] max-w-full rounded object-contain" />
          ) : isPdf ? (
            <object title={filename} data={url} type="application/pdf" className="h-[68vh] min-h-[340px] w-full rounded bg-card">
              <p className="p-6 text-muted-foreground">Use Open original to read this PDF in your browser.</p>
            </object>
          ) : <p className="p-4 text-muted-foreground">Use Open original to view this attachment.</p>}
        </div>
      </CardContent>
    </Card>
  );
}
