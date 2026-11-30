"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize, Minimize, Pause, Pin, Play } from "lucide-react";
import { Brand } from "@/components/board/brand";
import { CategoryBadge } from "@/components/board/notice-row";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { NoticeCategory } from "@/lib/notice-presentation";

type DisplayNotice = { id: string; title: string; description: string; category: NoticeCategory; priority: string; pinned: boolean; date: string; event: boolean };

export function CampusDisplay({ notices, unavailable }: { notices: DisplayNotice[]; unavailable: boolean }) {
  const router = useRouter();
  const [position, setPosition] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const total = Math.ceil(notices.length / 3);
  const current = total ? position % total : 0;

  useEffect(() => {
    if (paused || total <= 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setPosition((index) => (index + 1) % total);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [paused, total]);

  useEffect(() => {
    const timer = window.setInterval(() => { if (!document.hidden) router.refresh(); }, 45000);
    return () => window.clearInterval(timer);
  }, [router]);

  useEffect(() => {
    function onChange() { setFullscreen(Boolean(document.fullscreenElement)); }
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  return <main className="paper-decoration flex min-h-dvh flex-col bg-[var(--panel)] p-5 text-[var(--panel-text)] sm:p-8 xl:p-12">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <Brand inverse />
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"><Link href="/notices">Open board <ArrowUpRight /></Link></Button>
        <Button variant="outline" className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white" onClick={async () => {
          try {
            setFullscreenError(false);
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
          } catch { setFullscreenError(true); }
        }}>{fullscreen ? <Minimize /> : <Maximize />}{fullscreen ? "Exit full screen" : "Full screen"}</Button>
      </div>
    </header>
    {fullscreenError && <p role="status" className="mt-3 self-end text-sm">Full screen is unavailable in this browser.</p>}
    <section className="my-auto py-10 sm:py-14" aria-labelledby="screen-heading">
      <p className="eyebrow mb-3 text-[var(--panel-accent)]">Community display</p>
      <h1 id="screen-heading" className="editorial mb-6 text-5xl sm:text-7xl">Notice board</h1>
      {notices.length ? <div className="grid gap-4 md:grid-cols-3 xl:gap-6">
        {notices.slice(current * 3, current * 3 + 3).map((item) =>
          <Card key={item.id} className="rounded-2xl border-white/15 bg-white/[0.08] text-inherit shadow-none">
            <CardContent className="flex h-full flex-col p-5 xl:p-7">
              <div className="flex flex-wrap items-center gap-2"><CategoryBadge category={item.category} />{item.pinned && <span className="inline-flex items-center gap-1 text-xs"><Pin className="size-3" /> Pinned</span>}{item.priority === "High" && <span className="text-xs font-semibold text-[#ffdfb9]">High priority</span>}</div>
              <h2 className="editorial my-4 break-words text-3xl leading-tight xl:text-[2.7rem]">{item.title}</h2>
              <p className="mb-5 text-sm leading-relaxed text-[#ede5fd] xl:text-base">{item.description}</p>
              <p className="mt-auto border-t border-white/20 pt-3 text-sm font-medium text-[var(--panel-accent)]">{item.event ? "Event or deadline · " : "Posted · "}{item.date}</p>
            </CardContent>
          </Card>)}
      </div> : <>
        <p className="text-[#ede5fd]">{unavailable ? "Live notices are temporarily unavailable." : "No public notices have been published yet."}</p>
      </>}
    </section>
    {total > 1 && <footer className="flex flex-wrap items-center gap-2 border-t border-white/20 pt-4">
      <Button size="icon" variant="ghost" aria-label="Previous notices" className="hover:bg-white/10 hover:text-white" onClick={() => setPosition((index) => (index - 1 + total) % total)}><ArrowLeft /></Button>
      <span className="min-w-20 text-center text-sm text-[#ede5fd]" aria-live={paused ? "polite" : "off"}>{current + 1} of {total}</span>
      <Button size="icon" variant="ghost" aria-label="Next notices" className="hover:bg-white/10 hover:text-white" onClick={() => setPosition((index) => (index + 1) % total)}><ArrowRight /></Button>
      <Button variant="ghost" className="hover:bg-white/10 hover:text-white" type="button" aria-pressed={paused} onClick={() => setPaused((state) => !state)}>{paused ? <Play /> : <Pause />}{paused ? "Resume rotation" : "Pause rotation"}</Button>
    </footer>}
  </main>;
}
