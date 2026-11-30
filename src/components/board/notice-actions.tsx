"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bookmark, Check, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSavedNotices } from "./saved-provider";

export function BookmarkButton({ id, compact = false }: { id: string; compact?: boolean }) {
  const { entries, status, change } = useSavedNotices();
  const router = useRouter();
  const path = usePathname();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const saved = entries.some((entry) => entry.id === id);
  const label = saved ? "Remove saved notice" : "Save notice";

  async function toggle() {
    setError("");
    if (status === "guest") {
      router.push("/reader/sign-in?next=" + encodeURIComponent(path));
      return;
    }
    if (status !== "synced") {
      setError(status === "pending" ? "Bookmark sync is awaiting the database update." : "Bookmark sync is temporarily unavailable.");
      return;
    }
    setBusy(true);
    try { await change({ action: saved ? "remove" : "save", id }); }
    catch (failure) { setError(failure instanceof Error ? failure.message : "Could not update bookmark."); }
    finally { setBusy(false); }
  }

  return (
    <span className="relative inline-flex flex-col items-start">
      <Button type="button" variant={compact ? "ghost" : "outline"} size={compact ? "icon" : "default"} onClick={toggle}
        disabled={busy || status === "loading"} aria-label={label} aria-pressed={saved} title={label}
        className={compact ? "size-9 text-muted-foreground" : ""}>
        <Bookmark className={saved ? "fill-current text-primary" : ""} />{!compact && (saved ? "Saved" : "Save notice")}
      </Button>
      {error && <span role="status" className="absolute right-0 top-full z-20 mt-1 w-48 rounded-lg border bg-popover p-2.5 text-xs text-destructive shadow-md">{error}</span>}
    </span>
  );
}

export function ShareNotice() {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");

  useEffect(() => {
    if (state !== "copied") return;
    const timeout = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timeout);
  }, [state]);

  return state === "manual" ? (
    <label className="flex w-full max-w-sm flex-col gap-1 text-xs">
      Share this link
      <input className="rounded-md border bg-background px-2 py-1.5 text-sm" value={window.location.href} readOnly onFocus={(event) => event.currentTarget.select()} />
    </label>
  ) : (
    <Button type="button" variant="outline" onClick={async () => {
      try { await navigator.clipboard.writeText(window.location.href); setState("copied"); }
      catch { setState("manual"); }
    }}>{state === "copied" ? <Check /> : <Link2 />}<span aria-live="polite">{state === "copied" ? "Link copied" : "Copy link"}</span></Button>
  );
}
