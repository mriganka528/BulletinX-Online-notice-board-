import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getWorkspaceContext } from "@/lib/workspaces";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { PublishingActivity } from "./components/PublishingActivity";
import { ArrowRight, ArrowUpRight, CalendarClock, FileText, Globe, PenLine, Plus, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import prismadb from "@/lib/prismadb";
import { categoryLabels, formatNoticeDate } from "@/lib/notice-presentation";
import { hasPublishingFields, publishingSelect, withPublishingFields } from "@/lib/notice-columns";
import { publicNoticeWhere } from "@/lib/public-notices";
import { statusFilter } from "@/lib/admin-notices";
import { WorkspaceHeading } from "./components/WorkspaceHeading";
import { WorkspaceNoticeTable } from "./components/WorkspaceNoticeTable";

export const metadata: Metadata = { title: "Workspace overview" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ activity?: string }> }) {
  const [{ activity }, workspace] = await Promise.all([searchParams, getWorkspaceContext()]);
  if (!workspace) redirect("/sign-in");
  const period = activity === "last" || activity === "previous" ? activity : "current";
  const now = new Date();
  const publishing = await hasPublishingFields();
  const published = publicNoticeWhere(now, publishing);
  const scheduledWhere = statusFilter("SCHEDULED", now, publishing);
  const [active, drafts, scheduled, audience, recent, categoryGroups] = await Promise.all([
    prismadb.notice.count({ where: { ...workspace.noticeWhere, ...published } }),
    prismadb.notice.count({ where: { ...workspace.noticeWhere, status: "DRAFT" } }),
    prismadb.notice.count({ where: { ...workspace.noticeWhere, ...scheduledWhere } }),
    prismadb.subscriber.count(),
    prismadb.notice.findMany({
      where: workspace.noticeWhere,
      orderBy: [{ dateUpdated: "desc" }, { id: "desc" }], take: 6,
      select: { id: true, title: true, status: true, category: true, priority: true, dateCreated: true, ...publishingSelect(publishing) },
    }),
    prismadb.notice.groupBy({ by: ["category"], where: { ...workspace.noticeWhere, ...published }, _count: { _all: true }, orderBy: { _count: { category: "desc" } }, take: 5 }),
  ]);
  const metrics = [
    { label: "Published", value: active, icon: Globe, href: "/admin/notices?status=ACTIVE" },
    { label: "Drafts", value: drafts, icon: PenLine, href: "/admin/notices?status=DRAFT" },
    { label: "Scheduled", value: scheduled, icon: CalendarClock, href: "/admin/notices?status=SCHEDULED" },
    { label: "Shared subscribers", value: audience, icon: Users, href: "/admin/users" },
  ];
  return <>
    <WorkspaceHeading title="Overview" description={workspace.name + " · " + formatNoticeDate(now)}>
      <Button asChild><Link href="/admin/content"><Plus /> New notice</Link></Button>
    </WorkspaceHeading>
    <section className="paper-decoration mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[var(--panel)] p-6 text-[var(--panel-text)] sm:p-8">
      <div><p className="eyebrow mb-2 text-[var(--panel-accent)]">Public notice board</p><h2 className="editorial text-3xl sm:text-[2.5rem]">Manage community updates.</h2></div>
      <Button asChild variant="outline" className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"><Link href={workspace.selected ? "/notices?team=" + encodeURIComponent(workspace.selected.id) : "/notices"}>Open public board <ArrowUpRight /></Link></Button>
    </section>
    <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      {metrics.map(({ label, value, icon: Icon, href }) => <Card key={label} className="relative shadow-none transition-colors hover:bg-muted/60">
        <CardContent className="p-4 sm:p-5">
          <div className="mb-3 flex justify-between gap-2 text-sm font-medium text-muted-foreground"><Link className="after:absolute after:inset-0" href={href}>{label}</Link><Icon className="size-4 shrink-0" /></div>
          <p className="text-3xl font-semibold tabular-nums">{value}</p>
        </CardContent>
      </Card>)}
    </div>
    <Suspense key={period} fallback={<Skeleton className="mt-6 h-52 w-full" role="status" aria-label="Loading publishing activity" />}><PublishingActivity period={period} teamId={workspace.selected?.id ?? null} teamScope={workspace.enabled} /></Suspense>
    <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_290px]">
      <section aria-labelledby="recent-notices" className="min-w-0">
        <div className="mb-3 flex items-center justify-between gap-3"><h2 id="recent-notices" className="text-xl font-semibold tracking-tight">Recent activity</h2>
          <Button asChild size="sm" variant="ghost"><Link href="/admin/notices">All notices <ArrowRight /></Link></Button></div>
        <WorkspaceNoticeTable notices={recent.map(withPublishingFields)} emptyText="Your publishing activity will appear here." />
      </section>
      <Card className="shadow-none"><CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><FileText className="size-4 text-muted-foreground" /> Published by topic</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {categoryGroups.length ? categoryGroups.map(({ category, _count }) => <div className="space-y-1.5" key={category}>
            <div className="flex justify-between gap-2 text-sm"><Link className="hover:underline" href={"/admin/notices?status=ACTIVE&category=" + category}>{categoryLabels[category]}</Link><span className="text-muted-foreground">{_count._all}</span></div>
            <progress value={_count._all} max={active} className="block h-1.5 w-full overflow-hidden rounded bg-muted accent-primary" aria-label={categoryLabels[category] + " proportion of published notices"} />
          </div>) : <p className="text-sm text-muted-foreground">Publish a notice to see a topic breakdown.</p>}
        </CardContent>
      </Card>
    </div>
  </>;
}
