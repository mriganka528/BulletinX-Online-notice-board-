import Link from "next/link";
import { ArrowLeft, CalendarClock, FileText, Globe } from "lucide-react";
import { Brand } from "@/components/board/brand";
import { Card, CardContent } from "@/components/ui/card";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(360px,0.84fr)_minmax(0,1.16fr)]">
    <aside className="paper-decoration flex flex-col justify-between gap-5 bg-[var(--panel)] px-6 py-5 text-[var(--panel-text)] sm:px-10 lg:min-h-dvh lg:p-12 xl:p-16">
      <Brand inverse />
      <div className="hidden py-12 lg:block">
        <p className="eyebrow mb-4 text-[var(--panel-accent)]">Admin workspace</p>
        <p className="editorial max-w-md text-[clamp(3rem,5.8vw,6rem)] leading-[0.98]">Keep your community informed.</p>
        <ul className="mt-9 grid gap-4 text-sm font-medium text-[#ede5fd]">
          <li className="flex items-center gap-3"><FileText className="size-4 text-[var(--panel-accent)]" /> Draft and preview notices</li>
          <li className="flex items-center gap-3"><CalendarClock className="size-4 text-[var(--panel-accent)]" /> Schedule announcements and deadlines</li>
          <li className="flex items-center gap-3"><Globe className="size-4 text-[var(--panel-accent)]" /> Share one public board</li>
        </ul>
      </div>
      <Link href="/notices" className="hidden w-fit items-center gap-2 text-sm text-[#ede5fd] hover:text-white lg:inline-flex"><ArrowLeft className="size-4" /> Back to notice board</Link>
    </aside>
    <main className="grid min-w-0 place-items-center px-4 py-10 sm:px-8 sm:py-14">
      <Card className="w-full max-w-[470px] rounded-2xl shadow-none"><CardContent className="p-6 sm:p-9">{children}</CardContent></Card>
    </main>
  </div>;
}
