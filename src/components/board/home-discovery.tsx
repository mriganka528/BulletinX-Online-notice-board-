"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, Clock3, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { categoryLabels, type NoticeCategory } from "@/lib/notice-presentation";
import { cn } from "@/lib/utils";

type Highlight = { id: string; title: string; date: string; category: NoticeCategory };

export function Highlights({ notices, children }: { notices: Highlight[]; children: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const count = notices.length;
  const current = notices[count ? index % count : 0];

  return (
    <figure aria-label="Notice highlights" className="relative isolate min-h-[245px] overflow-hidden rounded-2xl border border-white/20 bg-[#36265b] sm:min-h-[330px] lg:min-h-[355px]">
      {children}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[#140c2b]/95 via-[#271a46]/15 to-transparent" />
      {count > 1 && <div className="absolute right-3 top-3 flex gap-1.5 sm:right-4 sm:top-4">
        <Button type="button" size="icon" variant="outline" aria-label="Previous highlight" onClick={() => setIndex((i) => (i + count - 1) % count)}
          className="size-9 rounded-full border-white/30 bg-[#21173a]/85 text-white shadow-none hover:bg-[#392454] hover:text-white"><ChevronLeft /></Button>
        <Button type="button" size="icon" variant="outline" aria-label="Next highlight" onClick={() => setIndex((i) => (i + 1) % count)}
          className="size-9 rounded-full border-white/30 bg-[#21173a]/85 text-white shadow-none hover:bg-[#392454] hover:text-white"><ChevronRight /></Button>
      </div>}
      <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-white/15 bg-[#201437]/85 px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="min-w-0" aria-live="polite" aria-atomic="true">
          <p className="mb-1 flex flex-wrap items-center gap-2 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[var(--signal)]">
            {current ? categoryLabels[current.category] : "Resources"}
            {current && <span className="font-medium normal-case tracking-normal text-white/85">· {current.date}</span>}
          </p>
          <p className="editorial line-clamp-2 break-words text-[1.4rem] leading-[1.1] sm:text-[1.8rem]">
            {current?.title ?? "Library announcements"}
          </p>
        </div>
        <Button asChild size="icon" className="size-10 shrink-0 rounded-full bg-white text-[#2a1e50] hover:bg-[var(--panel-accent)]">
          <Link aria-label={current ? "Open " + current.title : "Browse library announcements"}
            href={current ? "/notices/" + encodeURIComponent(current.id) : "/notices?category=Library"}><ArrowUpRight /></Link>
        </Button>
      </figcaption>
      {count > 1 && <div aria-hidden className="absolute inset-x-0 bottom-0 flex h-[3px] gap-1">
        {notices.map(({ id }, i) => <span key={id} className={cn("flex-1", i === index % count ? "bg-[#e0c9ff]" : "bg-white/20")} />)}
      </div>}
    </figure>
  );
}

const feedTabs = [
  { value: "recent", label: "Latest", icon: Clock3 },
  { value: "priority", label: "High priority", icon: Flag },
  { value: "events", label: "Events", icon: CalendarDays },
] as const;

export function HomeFeed({ panels }: { panels: Record<typeof feedTabs[number]["value"], React.ReactNode> }) {
  return <Tabs defaultValue="recent" className="mt-4">
    <TabsList aria-label="Filter latest notices" className="h-auto max-w-full flex-wrap justify-start gap-1 rounded-xl border bg-muted/60 p-1">
      {feedTabs.map(({ value, icon: Icon, label }) => (
        <TabsTrigger key={value} value={value} className="h-9 gap-1.5 rounded-lg px-2.5 text-xs sm:px-3 sm:text-sm">
          <Icon className="size-3.5" />{label}
        </TabsTrigger>
      ))}
    </TabsList>
    {feedTabs.map(({ value }) => <TabsContent key={value} value={value} className="mt-1">{panels[value]}</TabsContent>)}
  </Tabs>;
}
