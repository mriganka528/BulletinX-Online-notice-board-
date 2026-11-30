import type { Metadata } from "next";
import Link from "next/link";
import { LiveSearchForm, LiveSearchInput } from "@/components/board/live-search";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, Bookmark, LayoutGrid, List, ListFilter, X } from "lucide-react";
import { FilterSelect } from "@/components/board/filter-select";
import { BoardRail } from "@/components/board/board-rail";
import { NoticeRow } from "@/components/board/notice-row";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryLabels } from "@/lib/notice-presentation";
import { boardHref, getBoardPage, getPublicTeam, readBoardFilters, type BoardFilters } from "@/lib/public-notices";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function activeChips(filters: BoardFilters) {
  const updateLink = (change: Partial<BoardFilters>) => boardHref({ ...filters, ...change, page: 1 });
  return [
    ...(filters.q ? [{ label: "“" + filters.q + "”", href: updateLink({ q: "" }) }] : []),
    ...filters.category.map((category) => ({
      label: categoryLabels[category], href: updateLink({ category: filters.category.filter((item) => item !== category) }),
    })),
    ...filters.priority.map((priority) => ({
      label: priority + " priority", href: updateLink({ priority: filters.priority.filter((item) => item !== priority) }),
    })),
    ...(filters.from || filters.to ? [{ label: "Date range", href: updateLink({ from: "", to: "" }) }] : []),
    ...(filters.sort !== "recent" ? [{ label: "Oldest first", href: updateLink({ sort: "recent" }) }] : []),
  ];
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const filters = readBoardFilters(await searchParams);
  const filtered = Boolean(filters.team || filters.q || filters.category.length || filters.priority.length || filters.from || filters.to || filters.sort === "earliest");
  return {
    title: "Notice board",
    description: "Search notices, deadlines, events, and opportunities for students, employees, and visitors.",
    alternates: { canonical: filtered ? "/notices" : boardHref({ page: filters.page }), types: { "application/rss+xml": "/feed.xml" } },
    ...(filtered && { robots: { index: false, follow: true } }),
  };
}

export default async function NoticesPage({ searchParams }: Props) {
  const filters = readBoardFilters(await searchParams);
  const [result, team] = await Promise.all([getBoardPage(filters).catch(() => null), filters.team ? getPublicTeam(filters.team).catch(() => null) : null]);
  const clearHref = boardHref({ view: filters.view, team: filters.team });
  const chips = activeChips(filters);
  const categories = Object.entries(categoryLabels).map(([value, label]) => ({ value, label }));
  const priorities = ["High", "Medium", "Low"].map((value) => ({ value, label: value }));

  return (
    <div className="page-wrap pt-7 sm:pt-10">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4 rounded-2xl border bg-gradient-to-br from-secondary to-card p-5 sm:p-8">
        <div>
          <h1 className="editorial text-5xl sm:text-7xl">{team?.name ?? "Notice board"}</h1>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">Search announcements or narrow the board by topic, priority, and date.</p>
        </div>
        {filters.team && <Button asChild variant="ghost"><Link href="/notices"><ArrowLeft /> All boards</Link></Button>}
        <Button asChild variant="outline" className="bg-card shadow-none"><Link href="/saved"><Bookmark /> Saved notices</Link></Button>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_318px] lg:gap-10">
        <div className="min-w-0">
          <Card className="shadow-none">
            <CardContent className="p-4 sm:p-5">
              <LiveSearchForm initialQuery={filters.q} action="/notices" className="space-y-4">
                {filters.team && <input type="hidden" name="team" value={filters.team} />}
                {filters.view === "grid" && <input type="hidden" name="view" value="grid" />}
                <LiveSearchInput id="search-notices" label="Search notices" placeholder="Search notices…" className="h-10" />

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="notice-topic">Topic</Label>
                    <FilterSelect id="notice-topic" name="category" value={filters.category.join(",")} all="All topics" className="h-10"
                      options={[...(filters.category.length > 1 ? [{ value: filters.category.join(","), label: filters.category.map((item) => categoryLabels[item]).join(", ") }] : []), ...categories]} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="notice-priority">Priority</Label>
                    <FilterSelect id="notice-priority" name="priority" value={filters.priority.join(",")} all="Any priority" className="h-10"
                      options={[...(filters.priority.length > 1 ? [{ value: filters.priority.join(","), label: filters.priority.join(", ") }] : []), ...priorities]} />
                  </div>
                  <div className="col-span-2 space-y-1.5 sm:col-span-1">
                    <Label htmlFor="notice-sort">Sort by</Label>
                    <FilterSelect id="notice-sort" name="sort" value={filters.sort} className="h-10"
                      options={[{ value: "recent", label: "Newest first" }, { value: "earliest", label: "Oldest first" }]} />
                  </div>
                </div>
                <details open={Boolean(filters.from || filters.to) || undefined}>
                  <summary className="w-fit cursor-pointer text-sm font-medium text-muted-foreground hover:text-foreground"><ListFilter className="mr-1 inline size-4" /> Date range</summary>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div className="min-w-0 space-y-1.5"><Label htmlFor="notice-from">From</Label><Input key={filters.from} id="notice-from" type="date" name="from" defaultValue={filters.from} /></div>
                    <div className="min-w-0 space-y-1.5"><Label htmlFor="notice-to">Through</Label><Input key={filters.to} id="notice-to" type="date" name="to" defaultValue={filters.to} /></div>
                  </div>
                </details>
              </LiveSearchForm>
            </CardContent>
          </Card>

          {chips.length > 0 && <div className="mt-4 flex flex-wrap items-center gap-2" aria-label="Current filters">
            {chips.map(({ label, href }) => <Link key={href} href={href} aria-label={"Remove filter " + label} className="min-w-0 max-w-full rounded-lg">
              <Badge variant="secondary" className="max-w-full gap-1.5 rounded-lg px-2 py-1 hover:bg-accent">
                <span className="truncate">{label}</span><X className="size-3 shrink-0" />
              </Badge>
            </Link>)}
            <Link className="text-xs font-semibold underline underline-offset-4" href={clearHref}>Clear all</Link>
          </div>}

          <div className="mt-5 flex items-center justify-between gap-3 border-b pb-3">
            <h2 aria-live="polite" className="text-sm font-semibold">{result ? result.total + (result.total === 1 ? " notice" : " notices") : "Board unavailable"}</h2>
            <nav aria-label="Notice layout" className="inline-flex items-center gap-1 rounded-xl border bg-muted/60 p-1">
              {([{ view: "list", icon: List, label: "List view" }, { view: "grid", icon: LayoutGrid, label: "Card view" }] as const).map(({ view, icon: Icon, label }) => {
                const active = view === filters.view;
                return <Button key={view} asChild size="icon" variant={active ? "outline" : "ghost"}
                  className="size-8 rounded-lg border-transparent shadow-none">
                  <Link href={boardHref({ ...filters, view })} scroll={false} aria-current={active ? "true" : undefined}
                    aria-label={label} title={label}><Icon /></Link>
                </Button>;
              })}
            </nav>
          </div>

          {!result ? <p className="py-9 text-muted-foreground">Live notices are temporarily unavailable.</p> :
            result.notices.length ? (
              <div className={filters.view === "grid" ? "grid gap-3 pt-4 sm:grid-cols-2" : undefined}>
                {result.notices.map((notice) => <NoticeRow key={notice.id} notice={notice} card={filters.view === "grid"} />)}
              </div>
            ) : (
              <div className="py-9">
                <p className="text-muted-foreground">{chips.length ? "No notices match these filters." : "No public notices have been published yet."}</p>
                {chips.length > 0 && <Button asChild variant="outline" className="mt-4"><Link href={clearHref}>Clear filters</Link></Button>}
              </div>
            )}

          {result && result.pages > 1 && <nav aria-label="Notice pages" className="mt-5 flex flex-wrap items-center gap-3 border-t pt-4">
            {result.page > 1 && <Button asChild variant="outline"><Link href={boardHref({ ...filters, page: result.page - 1 })}><ArrowLeft /> Previous</Link></Button>}
            <span className="text-sm text-muted-foreground">Page {result.page} of {result.pages}</span>
            {result.page < result.pages && <Button asChild variant="outline"><Link href={boardHref({ ...filters, page: result.page + 1 })}>Next <ArrowRight /></Link></Button>}
          </nav>}
        </div>
        <Suspense fallback={<Skeleton className="h-60 rounded-2xl" />}><BoardRail filters={filters} publicTeam={team ? filters.team : undefined} /></Suspense>
      </div>
    </div>
  );
}
