import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, ArrowUpRight, ClipboardList, Monitor, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { NoticeRow } from "@/components/board/notice-row";
import { BoardRail } from "@/components/board/board-rail";
import { Highlights, HomeFeed } from "@/components/board/home-discovery";
import { QuickFindButton } from "@/components/board/quick-find";
import { formatNoticeDate } from "@/lib/notice-presentation";
import { getLatestNotices, getRecentNotices, type BoardNotice } from "@/lib/public-notices";

export const metadata: Metadata = { alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } } };
export const revalidate = 30;

function feedPanel(notices: BoardNotice[] | null, empty: string, href?: string) {
  if (notices?.length) return notices.map((notice) => <NoticeRow key={notice.id} notice={notice} />);
  return (
    <Card className="mt-4 shadow-none">
      <CardContent className="flex items-start gap-3 p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground"><ClipboardList className="size-5" /></span>
        <div>
          <h3 className="font-semibold">{notices ? empty : "Notices are temporarily unavailable"}</h3>
          {notices && href && <Link href={href} className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
            See all notices <ArrowRight className="size-3.5" />
          </Link>}
        </div>
      </CardContent>
    </Card>
  );
}

export default async function HomePage() {
  const [latest, priority, events] = await Promise.all([
    getLatestNotices().catch(() => null),
    getRecentNotices("priority").catch(() => null),
    getRecentNotices("events").catch(() => null),
  ]);
  const highlights = [...new Map([...(priority ?? []), ...(latest ?? []), ...(events ?? [])].map((notice) => [notice.id, notice])).values()]
    .slice(0, 4).map(({ id, title, category, publishAt, dateCreated }) =>
      ({ id, title, category, date: formatNoticeDate(publishAt ?? dateCreated) }));

  return <div className="page-wrap">
    <div className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-xs text-muted-foreground sm:py-4">
      <span className="inline-flex items-center gap-2 font-semibold"><span className="size-1.5 rounded-full bg-primary" /> Public notice board</span>
      <Link href="/display" className="inline-flex items-center gap-1.5 font-medium hover:text-foreground">
        <Monitor className="size-3.5" /> Display mode <ArrowUpRight className="size-3" />
      </Link>
    </div>

    <section aria-labelledby="home-title" className="board-hero relative isolate overflow-hidden rounded-[1.55rem] text-[var(--panel-text)] sm:rounded-[2rem]">
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-[16rem] -z-10 aspect-square w-[45rem] rounded-full border border-[#cfbaff]/25 shadow-[0_0_0_55px_#cdb7ff13,0_0_0_110px_#cdb7ff0e]" />
      <div className="grid items-center gap-7 px-5 py-8 sm:gap-9 sm:p-10 lg:grid-cols-[1fr_0.92fr] lg:p-12 xl:gap-14 xl:p-14">
        <div className="min-w-0">
          <p className="eyebrow mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[var(--signal)]">
            <Radio className="size-3.5" /> Community updates
          </p>
          <h1 id="home-title" className="editorial text-[clamp(2.85rem,7.4vw,5.25rem)] leading-[0.97]">
            Your community,<br className="hidden sm:block" /> <em className="text-[var(--panel-accent)]">in the loop.</em>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--panel-muted)] sm:mt-5 sm:text-base">
            Find announcements, deadlines, events, and opportunities for students, employees, and visitors.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-7">
            <QuickFindButton label="Search notices" className="h-11 border-transparent bg-[var(--panel-accent)] px-3.5 text-[hsl(var(--ink))] hover:bg-white hover:text-[hsl(var(--ink))] sm:px-5" />
            <Button asChild size="lg" variant="outline" className="h-11 border-white/30 bg-white/5 px-3.5 text-white hover:bg-white/15 hover:text-white sm:px-5">
              <Link href="/notices">Browse board <ArrowRight /></Link>
            </Button>
          </div>
        </div>

        <Highlights notices={highlights}>
          {/* The source images are pre-sized WebP and served directly from the static cache. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/board-library.webp" srcSet="/assets/board-library-small.webp 700w, /assets/board-library.webp 1200w"
            sizes="(max-width: 1023px) 85vw, 520px" width={1200} height={880} alt="Library reading room viewed from a balcony"
            className="absolute inset-0 -z-20 size-full object-cover object-[center_48%]" fetchPriority="high" />
        </Highlights>
      </div>
    </section>

    <section className="grid items-start gap-7 pt-9 sm:pt-11 lg:grid-cols-[minmax(0,1fr)_316px] lg:gap-9" aria-labelledby="latest-title">
      <div className="min-w-0">
        <div className="section-rule flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <h2 id="latest-title" className="editorial text-[2.5rem] leading-none sm:text-[3.15rem]">Latest notices</h2>
          <Button asChild variant="ghost" className="-mr-2 px-2 text-primary"><Link href="/notices">View all notices <ArrowRight /></Link></Button>
        </div>
        <HomeFeed panels={{
          recent: feedPanel(latest, "No notices published yet"),
          priority: feedPanel(priority, "No high priority notices", "/notices"),
          events: feedPanel(events, "No event notices published", "/notices"),
        }} />
      </div>
      <Suspense fallback={<Skeleton className="h-60 rounded-2xl" />}><BoardRail /></Suspense>
    </section>
  </div>;
}
