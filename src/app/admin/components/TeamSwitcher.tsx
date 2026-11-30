"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Building2, Check, ChevronsUpDown, Layers3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type TeamChoice = { id: string; name: string };

export function TeamSwitcher({ teams, current, compact, enabled }: {
  teams: TeamChoice[]; current: TeamChoice; compact?: boolean; enabled: boolean;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function select(id: string) {
    if (current.id === id) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/teams", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "switch", id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not switch teams.");
      window.location.assign("/admin");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not switch teams.");
      setBusy(false);
    }
  }

  return <Popover>
    <PopoverTrigger asChild>
      <Button type="button" variant="outline" aria-label={"Switch workspace, " + current.name}
        className={cn("h-auto w-full gap-2 rounded-xl border-white/20 bg-white/10 p-2 text-left text-white shadow-none hover:bg-white/15 hover:text-white",
          compact ? "justify-center px-0" : "justify-start")}>
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--panel-accent)] text-[var(--panel)]"><Building2 /></span>
        {!compact && <>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{current.name}</span>
            <span className="block text-[0.66rem] font-normal text-white/75">Switch workspace</span>
          </span>
          <ChevronsUpDown className="text-white/70" />
        </>}
      </Button>
    </PopoverTrigger>
    <PopoverContent side={compact ? "right" : "bottom"} align="start" className="w-60 space-y-1 rounded-xl p-2" aria-label="Team workspaces">
      <p className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Your workspaces</p>
      {teams.map(({ id, name }) => <Button key={id} type="button" variant={id === current.id ? "secondary" : "ghost"}
        disabled={busy || !enabled} onClick={() => { void select(id); }} className="h-9 w-full justify-start gap-2 px-2 shadow-none">
        <Layers3 /><span className="min-w-0 flex-1 truncate text-left">{name}</span>{id === current.id && <Check />}
      </Button>)}
      {error && <p role="alert" className="px-2 py-1 text-xs text-destructive">{error}</p>}
      <PopoverClose asChild><Button asChild variant="ghost" className="w-full justify-start border-t px-2 text-primary">
        <Link href="/admin/teams">Manage teams <ArrowUpRight className="ml-auto" /></Link>
      </Button></PopoverClose>
    </PopoverContent>
  </Popover>;
}
