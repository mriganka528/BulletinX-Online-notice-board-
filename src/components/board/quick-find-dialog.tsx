"use client";

import { ArrowRight, ArrowUpRight, Bookmark, FileText, LayoutDashboard, Monitor, PenLine, Search, Settings2, Users, UsersRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryLabels, type NoticeCategory } from "@/lib/notice-presentation";

export type QuickFindResult = { id: string; title: string; category: NoticeCategory; detail: string };

const shortcuts = {
  public: [
    { title: "Browse the board", href: "/notices", icon: FileText },
    { title: "Saved notices", href: "/saved", icon: Bookmark },
    { title: "Open display mode", href: "/display", icon: Monitor },
  ],
  admin: [
    { title: "New notice", href: "/admin/content", icon: PenLine },
    { title: "Workspace overview", href: "/admin", icon: LayoutDashboard },
    { title: "All notices", href: "/admin/notices", icon: FileText },
    { title: "Teams", href: "/admin/teams", icon: UsersRound },
    { title: "Subscribers", href: "/admin/users", icon: Users },
    { title: "Workspace settings", href: "/admin/settings", icon: Settings2 },
  ],
};

export default function QuickFindDialog({ scope, close }: {
  scope: "public" | "admin"; close: (restoreFocus: boolean) => void;
}) {
  const router = useRouter();
  const [input, setInput] = useState("");
  const query = input.trim();
  const [response, setResponse] = useState<{ query: string; results: QuickFindResult[] | null }>();
  const admin = scope === "admin";
  const listing = admin ? "/admin/notices" : "/notices";

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const result = await fetch("/api/" + scope + "/search?q=" + encodeURIComponent(query), { signal: controller.signal });
        if (!result.ok) throw new Error();
        const results: QuickFindResult[] = await result.json();
        if (!controller.signal.aborted) setResponse({ query, results });
      } catch {
        if (!controller.signal.aborted) setResponse({ query, results: null });
      }
    }, 160);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [scope, query]);

  function navigate(href: string) {
    close(false);
    router.push(href);
  }

  const current = response?.query === query ? response : undefined;
  const actions = shortcuts[scope].filter((item) => !query || item.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <Dialog open onOpenChange={(open) => { if (!open) close(true); }}>
      <DialogContent className="top-[min(27vh,11rem)] w-[calc(100%-1.5rem)] max-w-[38rem] translate-y-0 gap-0 overflow-hidden rounded-2xl border-border bg-card p-0"
        onCloseAutoFocus={(event) => event.preventDefault()}>
        <div className="border-b bg-muted/50 px-5 py-4">
          <DialogTitle>{admin ? "Find in workspace" : "Find a notice"}</DialogTitle>
          <DialogDescription className="mt-1.5">Search by title or words in a notice.</DialogDescription>
        </div>
        <Command shouldFilter={false} label={admin ? "Search workspace notices" : "Search public notices"} className="rounded-none">
          <CommandInput value={input} onValueChange={setInput} placeholder="Type to search…" maxLength={120} className="h-12" />
          <CommandList className="max-h-[min(47dvh,25rem)] px-2 py-1.5">
            {query && (
              <CommandGroup heading="Notices">
                {!current ? <div className="space-y-2 p-2" role="status" aria-label="Searching notices"><Skeleton className="h-9" /><Skeleton className="h-9" /></div> :
                  current.results === null ? <p role="status" className="px-2 py-3 text-sm text-muted-foreground">Search is temporarily unavailable.</p> :
                  current.results.length ? current.results.map((item) => (
                    <CommandItem key={item.id} value={"notice-" + item.id} className="cursor-pointer gap-3 rounded-lg p-2.5"
                      onSelect={() => navigate(listing + "/" + encodeURIComponent(item.id))}>
                      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground"><FileText /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{item.title}</span>
                        <span className="block truncate text-xs text-muted-foreground">{categoryLabels[item.category]} · {item.detail}</span>
                      </span>
                      <ArrowUpRight className="text-muted-foreground" />
                    </CommandItem>
                  )) : <p role="status" className="px-2 py-3 text-sm text-muted-foreground">No matching notices.</p>}
              </CommandGroup>
            )}
            {actions.length > 0 && <CommandGroup heading="Quick links">
              {actions.map(({ title, href, icon: Icon }) => (
                <CommandItem key={href} value={href} onSelect={() => navigate(href)} className="cursor-pointer rounded-lg p-2.5">
                  <Icon className="text-primary" />{title}<ArrowRight className="ml-auto text-muted-foreground" />
                </CommandItem>
              ))}
            </CommandGroup>}
            {query && <CommandGroup>
              <CommandItem value="all-results" className="cursor-pointer rounded-lg p-2.5"
                onSelect={() => navigate(listing + "?q=" + encodeURIComponent(query))}>
                <Search className="text-primary" /><span className="min-w-0 truncate">View all results for “{query}”</span><ArrowRight className="ml-auto text-muted-foreground" />
              </CommandItem>
            </CommandGroup>}
          </CommandList>
        </Command>
        <div className="hidden items-center gap-2 border-t bg-muted/40 px-4 py-2 text-xs text-muted-foreground sm:flex">
          <Badge variant="outline" className="rounded bg-card font-normal">↑ ↓</Badge> Navigate
          <Badge variant="outline" className="ml-2 rounded bg-card font-normal">Enter</Badge> Open
          <Badge variant="outline" className="ml-auto rounded bg-card font-normal">Esc</Badge> Close
        </div>
      </DialogContent>
    </Dialog>
  );
}
