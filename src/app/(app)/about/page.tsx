import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bell, BookOpen, CalendarDays, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About", description: "BulletinX is a community notice board for announcements, deadlines, and events.",
  alternates: { canonical: "/about", types: { "application/rss+xml": "/feed.xml" } },
};

const uses = [
  { icon: BookOpen, title: "Find what’s relevant", description: "Browse academic notices, workplace announcements, and updates on shared resources." },
  { icon: CalendarDays, title: "Keep track of dates", description: "Save notices you need and add published events or deadlines to your calendar." },
  { icon: ShieldCheck, title: "Publish for your community", description: "Administrators can draft, schedule, and pin notices from a dedicated workspace." },
];

export default function AboutPage() {
  return <div className="page-wrap pt-10 sm:pt-16">
    <section className="paper-decoration rounded-[1.5rem] bg-[var(--panel)] p-7 text-[var(--panel-text)] sm:p-14 lg:p-16">
      <p className="eyebrow mb-4 text-[var(--panel-accent)]">About BulletinX</p>
      <h1 className="editorial max-w-3xl text-5xl leading-none sm:text-7xl">One board for your whole community.</h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--panel-muted)] sm:text-lg">BulletinX gives students, employees, and visitors one place to find announcements, check deadlines, and see what’s happening.</p>
      <Button asChild className="mt-7 bg-[var(--panel-accent)] text-[#241643] hover:bg-[#f3eaff]"><Link href="/notices">Browse the board <ArrowRight /></Link></Button>
    </section>
    <section aria-labelledby="about-uses" className="pt-9 sm:pt-12">
      <h2 id="about-uses" className="editorial mb-5 text-4xl">How to use BulletinX</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {uses.map(({ icon: Icon, title, description }) => <Card key={title} className="shadow-none"><CardContent className="p-6">
          <span className="grid size-10 place-items-center rounded-lg bg-secondary text-secondary-foreground"><Icon className="size-5" /></span>
          <h3 className="mb-2 mt-5 text-lg font-semibold">{title}</h3><p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        </CardContent></Card>)}
      </div>
    </section>
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-y py-5">
      <p className="font-medium">Prefer updates in your inbox?</p><Button asChild variant="outline"><Link href="/newsletter"><Bell /> Subscribe by email</Link></Button>
    </div>
  </div>;
}
