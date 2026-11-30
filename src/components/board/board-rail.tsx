import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BellRing, BookOpen, CalendarDays, GraduationCap,
  LibraryBig, BriefcaseBusiness, Building2, Layers3, Megaphone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { categoryLabels, type NoticeCategory } from "@/lib/notice-presentation";
import { boardHref, getPublishedTeams, getPublicTopicCounts, type BoardFilters } from "@/lib/public-notices";
import { cn } from "@/lib/utils";

const featuredTopics = [
  { id: "Academic", icon: GraduationCap },
  { id: "FinalExam", icon: BookOpen },
  { id: "Events", icon: CalendarDays },
  { id: "Career", icon: BriefcaseBusiness },
  { id: "Library", icon: LibraryBig },
  { id: "CampusLife", icon: Megaphone },
] as const;

const allTopics = Object.entries(categoryLabels)
  .map(([id, label]) => ({ id: id as NoticeCategory, label }))
  .sort((a, b) => a.label.localeCompare(b.label));

export async function BoardRail({ filters, publicTeam }: { filters?: BoardFilters; publicTeam?: string }) {
  const [counts, teams] = await Promise.all([getPublicTopicCounts(publicTeam).catch(() => null), getPublishedTeams().catch(() => [])]);
  const activeTopics = filters?.category ?? [];

  function topicHref(id: NoticeCategory) {
    return boardHref({
      ...filters, page: 1,
      category: activeTopics.includes(id) ? activeTopics.filter((topic) => topic !== id) : [id],
    });
  }

  return (
    <aside aria-label="Board shortcuts" className="grid h-fit gap-5 sm:grid-cols-2 lg:grid-cols-1">
      <Card className="overflow-hidden rounded-2xl shadow-none">
        <header className="flex items-center justify-between gap-2 border-b bg-secondary/50 px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Layers3 className="size-4" /></span>
            <h2 className="text-[0.94rem] font-semibold tracking-tight">Browse by topic</h2>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button type="button" variant="ghost" size="sm" className="shrink-0 px-2 text-xs text-primary">All topics <ArrowUpRight /></Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="max-h-[min(65dvh,29rem)] w-64 overflow-y-auto rounded-xl p-2">
              <p className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Notice topics</p>
              <ul className="space-y-0.5">
                {allTopics.map(({ id, label }) => (
                  <li key={id}>
                    <PopoverClose asChild><Button asChild variant={activeTopics.includes(id) ? "secondary" : "ghost"} className="h-9 w-full justify-start px-2 shadow-none">
                      <Link href={topicHref(id)} aria-current={activeTopics.includes(id) ? "true" : undefined}>
                        <span className="flex-1 truncate">{label}</span>
                        {counts && <span className="tabular-nums text-muted-foreground">{counts[id] ?? 0}</span>}
                      </Link>
                    </Button></PopoverClose>
                  </li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
        </header>
        <CardContent className="grid gap-1 p-2.5 sm:p-3">
          {featuredTopics.map(({ id, icon: Icon }) => {
            const active = activeTopics.includes(id);
            return <Button key={id} asChild variant={active ? "secondary" : "ghost"}
              className="h-10 justify-start gap-2.5 rounded-xl px-2 text-sm font-medium shadow-none">
              <Link href={topicHref(id)} aria-current={active ? "true" : undefined}>
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-primary", active && "bg-card")}><Icon /></span>
                <span className="min-w-0 flex-1 truncate">{categoryLabels[id]}</span>
                {counts && <Badge variant="outline" className="justify-center rounded-md px-1.5 font-normal tabular-nums">{counts[id] ?? 0}</Badge>}
                <ArrowUpRight className="size-3.5 text-muted-foreground" />
              </Link>
            </Button>;
          })}
        </CardContent>
      </Card>
      {teams.length > 0 && <Card className="rounded-2xl shadow-none"><CardContent className="space-y-1 p-3.5">
        <h2 className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold"><Building2 className="size-4 text-primary" /> Team boards</h2>
        {teams.map(({ id, name }) => <Button key={id} asChild variant={id === publicTeam ? "secondary" : "ghost"} className="h-9 w-full justify-start px-2 shadow-none">
          <Link href={boardHref({ team: id, view: filters?.view })} aria-current={id === publicTeam ? "true" : undefined}>
            <span className="min-w-0 flex-1 truncate">{name}</span><ArrowUpRight />
          </Link>
        </Button>)}
      </CardContent></Card>}
      <Card className="paper-decoration overflow-hidden rounded-2xl border-0 bg-[var(--panel)] text-[var(--panel-text)] shadow-none">
        <CardContent className="p-6">
          <span className="mb-4 inline-grid size-10 place-items-center rounded-xl bg-white/10 text-[var(--panel-accent)]"><BellRing className="size-[19px]" /></span>
          <h2 className="editorial text-3xl">Updates in your inbox.</h2>
          <p className="mb-5 mt-2 text-sm leading-relaxed text-[var(--panel-muted)]">Get announcements, dates, and opportunities by email.</p>
          <Button asChild className="bg-[var(--panel-accent)] text-[#241643] hover:bg-[#f3eaff]"><Link href="/newsletter">Get email updates <ArrowRight /></Link></Button>
        </CardContent>
      </Card>
    </aside>
  );
}
