import Link from "next/link";
import { redirect } from "next/navigation";
import { getWorkspaceContext } from "@/lib/workspaces";
import { LiveSearchForm, LiveSearchInput } from "@/components/board/live-search";
import { FilterSelect } from "@/components/board/filter-select";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { categoryLabels, type NoticeCategory } from "@/lib/notice-presentation";
import { statusFilter, statusLabels, type DisplayStatus } from "@/lib/admin-notices";
import { hasPublishingFields, publishingSelect, withPublishingFields } from "@/lib/notice-columns";
import prismadb from "@/lib/prismadb";
import { WorkspaceHeading } from "../components/WorkspaceHeading";
import { WorkspaceNoticeTable } from "../components/WorkspaceNoticeTable";

const pageSize = 20;

export default async function AdminNotices({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [params, publishing, workspace] = await Promise.all([searchParams, hasPublishingFields(), getWorkspaceContext()]);
  if (!workspace) redirect("/sign-in");
  const get = (key: string) => typeof params[key] === "string" ? params[key] : "";
  const search = get("q").trim().slice(0, 160);
  const status = Object.hasOwn(statusLabels, get("status")) ? get("status") as DisplayStatus : "";
  const category = Object.hasOwn(categoryLabels, get("category")) ? get("category") as NoticeCategory : "";
  const priority = (["High", "Medium", "Low"] as const).find((item) => item === get("priority"));
  const author = /^[\w-]{1,100}$/.test(get("adminId")) ? get("adminId") : "";
  const date = (key: string) => /^\d{4}-\d{2}-\d{2}$/.test(get(key)) && Number.isFinite(Date.parse(get(key))) ? get(key) : "";
  const from = date("from");
  const to = date("to");
  const requestedPage = Math.min(10000, Math.max(1, Number.parseInt(get("page"), 10) || 1));
  const where: Prisma.NoticeWhereInput = {
    ...workspace.noticeWhere,
    AND: [
      ...(status ? [statusFilter(status, new Date(), publishing)] : []),
      ...(search ? [{ OR: [{ title: { contains: search, mode: "insensitive" as const } }, { content: { contains: search, mode: "insensitive" as const } }] }] : []),
    ],
    ...(category && { category }), ...(priority && { priority }), ...(author && { adminId: author }),
    ...((from || to) && { dateCreated: { ...(from && { gte: new Date(from) }), ...(to && { lte: new Date(to + "T23:59:59.999Z") }) } }),
  };
  const load = (page: number) => prismadb.notice.findMany({
    where, skip: (page - 1) * pageSize, take: pageSize,
    orderBy: [{ dateCreated: "desc" }, { id: "desc" }],
    select: {
      id: true, title: true, category: true, priority: true, status: true,
      dateCreated: true, ...publishingSelect(publishing),
      admin: { select: { firstName: true, lastName: true } },
    },
  });
  const [total, initial, authors] = await Promise.all([
    prismadb.notice.count({ where }), load(requestedPage),
    prismadb.admin.findMany({ ...(workspace.selected && { where: { Notice: { some: workspace.noticeWhere } } }), select: { id: true, firstName: true, lastName: true }, orderBy: { firstName: "asc" } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pages);
  const notices = page === requestedPage ? initial : await load(page);

  function href(nextPage: number) {
    const query = new URLSearchParams();
    const filters = { q: search, status, category, priority, adminId: author, from, to };
    for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value);
    if (nextPage > 1) query.set("page", String(nextPage));
    return "/admin/notices?" + query.toString();
  }

  return <>
    <WorkspaceHeading title="All notices" description={"Manage notices for " + workspace.name + "."}>
      <Button asChild><Link href="/admin/content"><Plus /> New notice</Link></Button>
    </WorkspaceHeading>
    <Card className="mb-5 shadow-none"><CardContent className="p-4 sm:p-5">
      <LiveSearchForm initialQuery={search} action="/admin/notices" className="space-y-4">
        <LiveSearchInput id="workspace-search" label="Search workspace notices" placeholder="Search by title or content…" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="min-w-0 space-y-1.5"><Label htmlFor="workspace-status">Status</Label><FilterSelect id="workspace-status" name="status" value={status} all="All statuses" options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))} /></div>
          <div className="min-w-0 space-y-1.5"><Label htmlFor="workspace-topic">Topic</Label><FilterSelect id="workspace-topic" name="category" value={category} all="All topics" options={Object.entries(categoryLabels).map(([value, label]) => ({ value, label }))} /></div>
          <div className="min-w-0 space-y-1.5"><Label htmlFor="workspace-priority">Priority</Label><FilterSelect id="workspace-priority" name="priority" value={priority || ""} all="Any priority" options={["High", "Medium", "Low"].map((value) => ({ value, label: value }))} /></div>
          <div className="min-w-0 space-y-1.5"><Label htmlFor="workspace-author">Author</Label><FilterSelect id="workspace-author" name="adminId" value={author} all="All authors" options={authors.map((item) => ({ value: item.id, label: item.firstName + " " + item.lastName }))} /></div>
        </div>
        <details open={Boolean(from || to) || undefined}>
          <summary className="w-fit cursor-pointer text-sm text-muted-foreground">Created date range</summary>
          <div className="mt-3 grid grid-cols-2 gap-3 md:max-w-md">
            <div className="min-w-0 space-y-1.5"><Label htmlFor="workspace-from">From</Label><Input key={from} id="workspace-from" name="from" type="date" defaultValue={from} /></div>
            <div className="min-w-0 space-y-1.5"><Label htmlFor="workspace-to">Through</Label><Input key={to} id="workspace-to" name="to" type="date" defaultValue={to} /></div>
          </div>
        </details>
      </LiveSearchForm>
    </CardContent></Card>
    <div className="mb-3 flex justify-between gap-3 text-sm text-muted-foreground">
      <span aria-live="polite">{total} {total === 1 ? "notice" : "notices"}</span>
      {(search || status || category || priority || author || from || to) && <Link href="/admin/notices" className="font-medium text-foreground underline underline-offset-4">Clear filters</Link>}
    </div>
    <WorkspaceNoticeTable notices={notices.map(withPublishingFields)} emptyText="No notices match your filters." />
    {pages > 1 && <nav className="mt-5 flex flex-wrap items-center gap-3" aria-label="Workspace notice pages">
      {page > 1 && <Button asChild variant="outline"><Link href={href(page - 1)}><ArrowLeft /> Previous</Link></Button>}
      <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
      {page < pages && <Button asChild variant="outline"><Link href={href(page + 1)}>Next <ArrowRight /></Link></Button>}
    </nav>}
  </>;
}
