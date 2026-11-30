import Link from "next/link";
import { Prisma } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import prismadb from "@/lib/prismadb";

const dayMs = 86400000;
type Period = "current" | "last" | "previous";
const offsets: Record<Period, number> = { current: 0, last: 7, previous: 14 };
const periods: { key: Period; label: string }[] = [
  { key: "current", label: "Last 7 days" }, { key: "last", label: "Prior 7 days" }, { key: "previous", label: "15–21 days ago" },
];

export async function PublishingActivity({ period, teamId, teamScope }: { period: Period; teamId: string | null; teamScope: boolean }) {
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);
  const last = now.getTime() - offsets[period] * dayMs;
  const days = Array.from({ length: 7 }, (_, index) => new Date(last - (6 - index) * dayMs));
  const rows = await prismadb.$queryRaw<{ day: Date; count: number }[]>`
    SELECT date_trunc('day', "dateCreated") AS day, count(*)::int AS count
    FROM "Notice"
    WHERE "dateCreated" >= ${days[0]} AND "dateCreated" < ${new Date(last + dayMs)}
    ${teamScope ? Prisma.sql`AND "teamId" IS NOT DISTINCT FROM ${teamId}` : Prisma.empty}
    GROUP BY 1
  `;
  const daily = new Map(rows.map(({ day, count }) => [day.toISOString(), count]));
  const countFor = (day: Date) => daily.get(day.toISOString()) ?? 0;
  const max = Math.max(1, ...daily.values());
  const labels = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

  return <Card className="mt-6 shadow-none">
    <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-4">
      <CardTitle className="text-lg">Notices created</CardTitle>
      <nav aria-label="Publishing activity period" className="flex flex-wrap gap-1">
        {periods.map(({ key, label }) => <Button key={key} asChild size="sm" variant={period === key ? "secondary" : "ghost"}>
          <Link href={key === "current" ? "/admin" : "/admin?activity=" + key} scroll={false} aria-current={period === key ? "true" : undefined}>{label}</Link>
        </Button>)}
      </nav>
    </CardHeader>
    <CardContent>
      <div className="grid grid-cols-7 gap-2 sm:gap-4" role="list" aria-label="Notices created per day">
        {days.map((day) => <div key={day.toISOString()} role="listitem" className="space-y-2 text-center" aria-label={labels.format(day) + ", " + countFor(day) + " notices"}>
          <div className="relative mx-auto flex h-20 max-w-20 items-end overflow-hidden rounded-md bg-muted">
            <div aria-hidden className="w-full rounded-md bg-primary/75" style={{ height: Math.round(countFor(day) / max * 100) + "%" }} />
          </div>
          <div aria-hidden><p className="text-sm font-semibold tabular-nums">{countFor(day)}</p><p className="text-[0.65rem] text-muted-foreground sm:text-xs">{labels.format(day)}</p></div>
        </div>)}
      </div>
    </CardContent>
  </Card>;
}
