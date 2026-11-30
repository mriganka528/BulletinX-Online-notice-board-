"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Bell, Bookmark, ChevronRight, CircleHelp, House, LayoutGrid, Menu, Monitor, Palette, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { AppearanceOptions, ThemePicker } from "./appearance";
import { Brand } from "./brand";
import { useSavedNotices } from "./saved-provider";
import { QuickFindButton } from "./quick-find";

const links = [
  { href: "/", label: "Home", icon: House },
  { href: "/notices", label: "Notice board", icon: LayoutGrid },
  { href: "/about", label: "About", icon: CircleHelp },
];

function bookmarkLabel(count: number) {
  return count ? "Saved notices, " + count : "Saved notices";
}

export function SiteHeader() {
  const pathname = usePathname();
  const { entries } = useSavedNotices();
  const count = entries.length;
  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href + "/"));

  return (
    <header className="border-b bg-background/95">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-md focus:bg-card focus:p-3">Skip to content</a>
      <div className="page-wrap flex h-[67px] items-center justify-between gap-2">
        <Brand />
        <nav aria-label="Main navigation" className="hidden h-full items-center gap-5 md:flex xl:gap-8">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={cn(
              "relative flex h-full items-center whitespace-nowrap text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              isActive(href) && "font-semibold text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary",
            )}>{label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-1.5">
          <QuickFindButton compact className="size-9 border-transparent bg-transparent lg:hidden" />
          <QuickFindButton shortcut label="Search" className="hidden h-9 rounded-lg bg-card text-muted-foreground lg:inline-flex" />
          <div className="hidden md:block"><ThemePicker /></div>
          <Button asChild variant="ghost" size="icon" className="relative shrink-0">
            <Link href="/saved" aria-label={bookmarkLabel(count)}>
              <Bookmark className={cn("size-4", count > 0 && "text-primary")} />
              {count > 0 && <span aria-hidden className="absolute right-0 top-0 grid min-h-4 min-w-4 place-items-center rounded-full bg-primary px-0.5 text-[9px] leading-none text-primary-foreground">{count > 99 ? "99+" : count}</span>}
            </Link>
          </Button>
          <Button asChild variant="ghost" className="hidden gap-1.5 px-2 md:inline-flex lg:px-3">
            <Link href="/sign-in">Admin <ArrowUpRight className="size-3.5" /></Link>
          </Button>
          <Button asChild className="hidden gap-2 md:inline-flex"><Link href="/newsletter"><Bell /> Get updates</Link></Button>

          <Sheet>
            <SheetTrigger asChild><Button variant="outline" size="icon" className="shrink-0 md:hidden" aria-label="Open menu"><Menu className="size-5" /></Button></SheetTrigger>
            <SheetContent aria-describedby={undefined} className="flex h-dvh w-[min(92vw,23rem)] flex-col gap-0 overflow-y-auto bg-card p-0 [&>button]:text-white">
              <SheetTitle className="sr-only">BulletinX navigation</SheetTitle>
              <div className="paper-decoration shrink-0 rounded-bl-[1.75rem] bg-[var(--panel)] p-5 pb-6 text-[var(--panel-text)]">
                <SheetClose asChild><Brand inverse /></SheetClose>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <SheetClose asChild><Button asChild variant="outline" className="h-11 justify-start border-white/20 bg-white/10 px-2.5 text-white hover:bg-white/15 hover:text-white">
                    <Link href="/saved"><Bookmark /> Saved{count > 0 && <span className="ml-auto text-xs">{count}</span>}</Link>
                  </Button></SheetClose>
                  <SheetClose asChild><Button asChild variant="outline" className="h-11 justify-start border-white/20 bg-white/10 px-2.5 text-white hover:bg-white/15 hover:text-white">
                    <Link href="/display"><Monitor /> Display</Link>
                  </Button></SheetClose>
                </div>
              </div>
              <nav aria-label="Mobile navigation" className="grid gap-1 p-4">
                {[...links, { href: "/newsletter", label: "Get email updates", icon: Bell }, { href: "/sign-in", label: "Admin sign in", icon: Shield }]
                  .map(({ href, label, icon: Icon }) => (
                  <SheetClose key={href} asChild>
                    <Button asChild variant={isActive(href) ? "secondary" : "ghost"} className="h-11 justify-start gap-2.5 px-2 shadow-none">
                      <Link href={href} aria-current={isActive(href) ? "page" : undefined}>
                        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Icon /></span>
                        <span>{label}</span><ChevronRight className="ml-auto text-muted-foreground" />
                      </Link>
                    </Button>
                  </SheetClose>
                ))}
              </nav>
              <div className="mx-4 mb-4 rounded-2xl border bg-muted/40 p-3.5">
                <p className="mb-3 flex items-center gap-2 text-sm font-semibold"><Palette className="size-4 text-primary" /> Appearance</p>
                <AppearanceOptions />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
