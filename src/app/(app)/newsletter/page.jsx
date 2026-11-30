import { BellRing, BookOpen, CalendarDays } from "lucide-react";
import Newsletter from "./components/Newsletter";

export const metadata = {
  title: "Email updates", description: "Subscribe to BulletinX for campus notices, events, and opportunities.",
  alternates: { canonical: "/newsletter", types: { "application/rss+xml": "/feed.xml" } },
};

export default function NewsletterPage() {
  return <div className="page-wrap grid max-w-[1080px] items-start gap-5 pt-9 sm:pt-16 md:grid-cols-[1fr_1fr]">
    <div className="paper-decoration rounded-[1.35rem] bg-[var(--panel)] p-7 text-[var(--panel-text)] sm:p-10">
      <span className="mb-7 grid size-11 place-items-center rounded-xl bg-white/10 text-[var(--panel-accent)]"><BellRing className="size-5" /></span>
      <h1 className="editorial text-[clamp(2.6rem,5vw,4.4rem)] leading-none">Updates in your inbox.</h1>
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--panel-muted)] sm:text-base">Subscribe to receive community updates by email.</p>
      <ul className="mt-7 space-y-3 border-t border-white/20 pt-6 text-sm text-[#ede5fd]">
        <li className="flex items-center gap-3"><BookOpen className="size-4 text-[var(--panel-accent)]" /> Academic notices and deadlines</li>
        <li className="flex items-center gap-3"><CalendarDays className="size-4 text-[var(--panel-accent)]" /> Campus events and opportunities</li>
      </ul>
    </div>
    <Newsletter />
  </div>;
}
