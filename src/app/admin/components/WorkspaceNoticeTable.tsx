import Link from "next/link";
import { ArrowUpRight, FileText, Pin } from "lucide-react";
import type { Notice } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CategoryBadge } from "@/components/board/notice-row";
import { formatNoticeDate } from "@/lib/notice-presentation";
import { noticeStatus, statusLabels } from "@/lib/admin-notices";

type Row = Pick<Notice, "id" | "title" | "category" | "priority" | "status" | "dateCreated" | "publishAt" | "expiresAt" | "pinned"> & { admin?: { firstName: string; lastName: string } };

export function WorkspaceNoticeTable({ notices, emptyText }: { notices: Row[]; emptyText: string }) {
  if (!notices.length) return <Card className="shadow-none"><CardContent className="flex items-center gap-4 p-6 text-sm text-muted-foreground">
    <FileText className="size-5" />{emptyText}
  </CardContent></Card>;
  const now = new Date();
  return <Card className="shadow-none">
    <Table>
      <TableHeader className="bg-muted/60"><TableRow>
        <TableHead className="min-w-40 px-4 sm:px-5">Notice</TableHead><TableHead className="hidden md:table-cell">Topic</TableHead><TableHead>Status</TableHead><TableHead className="hidden lg:table-cell">Priority</TableHead><TableHead className="hidden sm:table-cell">Created</TableHead><TableHead><span className="sr-only">Open</span></TableHead>
      </TableRow></TableHeader>
      <TableBody>{notices.map((notice) => {
        const state = noticeStatus(notice, now);
        const href = "/admin/notices/" + encodeURIComponent(notice.id);
        return <TableRow key={notice.id}>
          <TableCell className="px-4 sm:px-5">
            <Link className="inline-flex items-center gap-1.5 font-semibold hover:underline" href={href}>{notice.pinned && <Pin className="size-3.5 shrink-0 text-muted-foreground" />}{notice.title}</Link>
            {notice.admin && <p className="mt-0.5 text-xs text-muted-foreground">{notice.admin.firstName} {notice.admin.lastName}</p>}
          </TableCell>
          <TableCell className="hidden md:table-cell"><CategoryBadge category={notice.category} /></TableCell>
          <TableCell><Badge variant={state === "ACTIVE" ? "secondary" : "outline"} className="whitespace-nowrap">{statusLabels[state]}</Badge></TableCell>
          <TableCell className={"hidden lg:table-cell " + (notice.priority === "High" ? "font-semibold text-destructive" : "text-muted-foreground")}>{notice.priority}</TableCell>
          <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">{formatNoticeDate(notice.dateCreated)}</TableCell>
          <TableCell><Button asChild size="icon" variant="ghost"><Link href={href} aria-label={"Open " + notice.title}><ArrowUpRight /></Link></Button></TableCell>
        </TableRow>;
      })}</TableBody>
    </Table>
  </Card>;
}
