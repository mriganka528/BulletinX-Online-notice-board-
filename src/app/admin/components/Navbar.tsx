"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Archive, ArrowUpRight, CalendarClock, ChevronDown, ChevronRight, FileText, Globe2,
  LayoutDashboard, Menu, Monitor, Palette, PanelLeftClose, PanelLeftOpen, Plus, Settings2, Users, UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useSyncExternalStore } from "react";
import { AppearanceOptions, ThemePicker } from "@/components/board/appearance";
import { TeamSwitcher, type TeamChoice } from "./TeamSwitcher";
import { Brand } from "@/components/board/brand";
import { QuickFindButton } from "@/components/board/quick-find";
import { ClerkAccountSignOut } from "@/components/auth/clerk-actions";
import { SignOutButton } from "@/components/auth/AuthForm";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string; icon: LucideIcon };

const workspace: NavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "All notices", href: "/admin/notices", icon: FileText },
  { label: "Teams", href: "/admin/teams", icon: UsersRound },
  { label: "Subscribers", href: "/admin/users", icon: Users },
  { label: "Settings", href: "/admin/settings", icon: Settings2 },
];

const views: NavItem[] = [
  { label: "Published board", href: "/notices", icon: Globe2 },
  { label: "Display mode", href: "/display", icon: Monitor },
];

const queues: NavItem[] = [
  { label: "Drafts", href: "/admin/notices?status=DRAFT", icon: Archive },
  { label: "Scheduled", href: "/admin/notices?status=SCHEDULED", icon: CalendarClock },
];

const storageKey = "bulletinx:compact-workspace";
const sidebarEvent = "bulletinx:workspace-sidebar";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(sidebarEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(sidebarEvent, callback);
  };
}

let memoryPreference = false;
function compactSnapshot() {
  try { return window.localStorage.getItem(storageKey) === "true"; }
  catch { return memoryPreference; }
}

function setCompact(value: boolean) {
  memoryPreference = value;
  try { window.localStorage.setItem(storageKey, String(value)); }
  catch { /* The current tab can still use the preference. */ }
  window.dispatchEvent(new Event(sidebarEvent));
}

function isActive(path: string, href: string, status?: string | null) {
  const [route, query] = href.split("?");
  if (query) return path === route && query === "status=" + status;
  return path === route || (route !== "/admin" && path.startsWith(route + "/"));
}

function WorkspaceNav({ items, label, path, status, compact = false, drawer = false }: {
  items: NavItem[]; label: string; path: string; status?: string | null; compact?: boolean; drawer?: boolean;
}) {
  return <nav aria-label={label} className="space-y-1">
    {!compact && <p className="px-2.5 pb-1 pt-1 text-[0.67rem] font-semibold uppercase tracking-[0.15em] text-[#b5a8d3]">{label}</p>}
    {items.map(({ href, label: name, icon: Icon }) => {
      const active = isActive(path, href, status);
      const link = (
        <Button asChild variant="ghost" title={compact ? name : undefined}
          className={cn("relative h-10 w-full gap-3 rounded-lg border border-transparent text-white/85 hover:bg-white/10 hover:text-white",
            compact ? "justify-center px-0" : "justify-start px-2.5",
            active && "border-[#b69bea55] bg-[#b69bea27] font-semibold text-white hover:bg-[#b69bea37]")}>
          <Link href={href} aria-current={active ? "page" : undefined} aria-label={compact ? name : undefined}>
            {active && !compact && <span aria-hidden className="absolute -left-px top-2 h-5 w-[3px] rounded-r bg-[#d9c4ff]" />}
            <Icon className={active ? "text-[#dccbff]" : "text-[#bdb0db]"} />
            {!compact && <span>{name}</span>}
            {!compact && (active ? <ChevronRight className="ml-auto text-[#d5bfff]" /> :
              label === "Public views" && <ArrowUpRight className="ml-auto text-[#bdb0db]" />)}
          </Link>
        </Button>
      );

      return drawer ? <SheetClose key={href} asChild>{link}</SheetClose> : <div key={href}>{link}</div>;
    })}
  </nav>;
}

function AccountMenu({ name, clerk, compact, drawer }: {
  name: string; clerk: boolean; compact: boolean; drawer: boolean;
}) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part.at(0)?.toUpperCase()).join("") || "A";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" aria-label="Workspace account menu"
          className={cn("h-auto w-full gap-2.5 rounded-xl border border-white/15 bg-white/5 text-left text-white hover:bg-white/10 hover:text-white", compact ? "justify-center p-1" : "justify-start p-2")}>
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--panel-accent)] text-xs font-bold text-[#2b2051]">{initials}</span>
          {!compact && <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{name || "Administrator"}</span>
              <span className="block text-[0.69rem] font-normal text-[#c1b4db]">Administrator</span>
            </span>
            <ChevronDown className="shrink-0 text-[#c5b9dd]" />
          </>}
        </Button>
      </PopoverTrigger>
      <PopoverContent side={compact ? "right" : "top"} align={compact ? "end" : "start"} aria-label="Workspace account" className="w-56 rounded-xl p-2">
        <p className="truncate px-2 py-1 text-sm font-semibold">{name || "Workspace account"}</p>
        <div className="mt-1 space-y-1 border-t pt-1">
          <Button asChild variant="ghost" className="w-full justify-start px-2">
            {drawer ? <SheetClose asChild><Link href="/admin/settings"><Settings2 /> Account &amp; appearance</Link></SheetClose> :
              <Link href="/admin/settings"><Settings2 /> Account &amp; appearance</Link>}
          </Button>
          <div className="px-2">{clerk ? <ClerkAccountSignOut /> : <SignOutButton />}</div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

type TeamProps = { teams: TeamChoice[]; current: TeamChoice; enabled: boolean };

function SidebarContents({ path, status, name, clerk, teams, current, enabled, compact = false, drawer = false }: TeamProps & {
  path: string; status: string | null; name: string; clerk: boolean; compact?: boolean; drawer?: boolean;
}) {
  const action = (
    <Button asChild title={compact ? "New notice" : undefined} className={cn(
      "h-11 w-full rounded-xl bg-[var(--panel-accent)] font-semibold text-[var(--panel)] shadow-none hover:bg-white",
      compact && "px-0",
    )}>
      <Link href="/admin/content" aria-label={compact ? "New notice" : undefined}><Plus />{!compact && "New notice"}</Link>
    </Button>
  );

  return <>
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-3 pb-4 pt-1 [scrollbar-width:thin]">
      <div className="grid gap-2">
        <TeamSwitcher teams={teams} current={current} enabled={enabled} compact={compact} />
        {drawer ? <SheetClose asChild>{action}</SheetClose> : action}
        {drawer && <details className="rounded-xl border border-white/15 bg-white/5">
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            <Palette className="size-4 text-[var(--panel-accent)]" /> Appearance <ChevronDown className="ml-auto size-4 text-white/75" />
          </summary>
          <div className="px-3 pb-3"><AppearanceOptions darkSurface /></div>
        </details>}
        {!drawer && <QuickFindButton label="Find in workspace" compact={compact} shortcut={!compact}
          className={cn("h-10 w-full rounded-xl border-white/15 bg-white/[0.07] text-white/85 hover:bg-white/10 hover:text-white",
            compact ? "px-0" : "px-2.5")} />}
      </div>

      <WorkspaceNav items={workspace} label="Workspace" path={path} compact={compact} drawer={drawer} />
      <div className="border-t border-white/15 pt-3">
        <WorkspaceNav items={queues} label="Publishing queue" path={path} status={status} compact={compact} drawer={drawer} />
      </div>
      <div className="border-t border-white/15 pt-3">
        <WorkspaceNav items={views.map((item) => item.href === "/notices" && current.id ? { ...item, href: "/notices?team=" + encodeURIComponent(current.id) } : item)} label="Public views" path={path} compact={compact} drawer={drawer} />
      </div>
    </div>
    <div className="border-t border-white/15 p-3">
      <AccountMenu name={name} clerk={clerk} compact={compact} drawer={drawer} />
    </div>
  </>;
}

function workspaceSection(path: string) {
  if (path.startsWith("/admin/content/update/")) return "Edit notice";
  if (path.startsWith("/admin/notices/")) return "Notice details";
  if (path.startsWith("/admin/content/")) return "Attachment";
  if (path === "/admin/content") return "Notice editor";
  return workspace.find((item) => isActive(path, item.href))?.label ?? "Overview";
}

export default function Navbar({ name, clerk, ...team }: TeamProps & { name: string; clerk: boolean }) {
  const path = usePathname();
  const status = useSearchParams().get("status");
  const compact = useSyncExternalStore(subscribe, compactSnapshot, () => false);

  return <>
    <aside id="workspace-sidebar" aria-label="Workspace sidebar" data-compact={compact}
      className="workspace-sidebar sticky top-0 row-span-2 hidden h-dvh min-h-0 flex-col text-white lg:flex">
      <div className={cn("flex shrink-0 items-center", compact ? "flex-col gap-2 px-2 pb-2 pt-4" : "h-[70px] justify-between px-4")}>
        <Brand href="/admin" inverse compact={compact} />
        <Button type="button" variant="ghost" size="icon" className="size-8 text-white/75 hover:bg-white/10 hover:text-white"
          title={compact ? "Expand sidebar" : "Collapse sidebar"} aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
          aria-controls="workspace-sidebar" aria-expanded={!compact} onClick={() => setCompact(!compact)}>
          {compact ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>
      </div>
      <SidebarContents {...team} path={path} status={status} name={name} clerk={clerk} compact={compact} />
    </aside>

    <header className="sticky top-0 z-30 flex h-[62px] min-w-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur-sm sm:gap-4 sm:px-8 lg:col-start-2">
      <Sheet>
        <SheetTrigger asChild><Button type="button" variant="outline" size="icon" className="shrink-0 lg:hidden" aria-label="Open workspace menu"><Menu className="size-5" /></Button></SheetTrigger>
        <SheetContent side="left" aria-describedby={undefined}
          className="workspace-sidebar flex h-dvh w-[min(88vw,19rem)] flex-col gap-0 border-r border-white/10 bg-[var(--panel)] p-0 text-white [&>button]:text-white">
          <SheetTitle className="sr-only">Publishing workspace</SheetTitle>
          <div className="paper-decoration mb-4 shrink-0 rounded-br-[1.75rem] border-b border-white/15 bg-white/5 px-4 pb-4 pt-5"><SheetClose asChild><Brand href="/admin" inverse /></SheetClose><p className="mt-2 text-xs font-medium text-white/75">Publishing workspace</p></div>
          <SidebarContents {...team} path={path} status={status} name={name} clerk={clerk} drawer />
        </SheetContent>
      </Sheet>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-xs sm:text-sm">
        <Link href="/admin" className="hidden shrink-0 text-muted-foreground hover:text-foreground sm:block">Workspace</Link>
        <ChevronRight aria-hidden className="hidden size-3.5 shrink-0 text-muted-foreground sm:block" />
        <span className="truncate font-semibold" aria-current="page">{workspaceSection(path)}</span>
      </nav>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <div className="hidden lg:block"><ThemePicker /></div>
        <QuickFindButton label="Find in workspace" compact className="size-9 lg:hidden" />
        <Button asChild variant="outline" className="h-9 shadow-none max-sm:px-2.5">
          <Link href={team.current.id ? "/notices?team=" + encodeURIComponent(team.current.id) : "/notices"}><span className="hidden sm:inline">Published</span><span className="sm:hidden">Public</span> board <ArrowUpRight /></Link>
        </Button>
      </div>
    </header>
  </>;
}
