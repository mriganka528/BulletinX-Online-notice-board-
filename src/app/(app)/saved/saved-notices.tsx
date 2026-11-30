"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Cloud, CloudOff, Import, Search } from "lucide-react";
import { BrandMark } from "@/components/board/brand";
import { BookmarkButton } from "@/components/board/notice-actions";
import { readPreviousBookmarks, useSavedNotices } from "@/components/board/saved-provider";
import { CategoryBadge } from "@/components/board/notice-row";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNoticeDate } from "@/lib/notice-presentation";

export function SavedNotices() {
  const { entries, status, change, refresh } = useSavedNotices();
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const legacy = status === "synced" ? readPreviousBookmarks() : [];

  async function importBookmarks() {
    setBusy(true);
    setMessage("");
    try {
      await change({ action: "import", ids: legacy });
      try { localStorage.removeItem("bulletinx:saved-v1"); } catch { /* The server already has the bookmarks. */ }
      setMessage("Your available browser bookmarks were imported.");
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : "Could not import bookmarks.");
    } finally { setBusy(false); }
  }

  if (status === "loading") return <Skeleton className="h-28 w-full" aria-label="Loading saved notices" role="status" />;
  if (status !== "synced") return (
    <Card className="shadow-none"><CardContent className="flex flex-col items-start gap-3 p-5 sm:p-7">
      <BrandMark className="size-12" />
      <h2 className="text-lg font-semibold">{status === "guest" ? "Sign in to see your bookmarks" : "Bookmark sync is unavailable"}</h2>
      <p className="text-sm text-muted-foreground">
        {status === "guest" ? "After signing in, you can also import bookmarks saved in this browser." :
          status === "pending" ? "Sync will be available after the database update." : "Check back shortly to view your saved notices."}
      </p>
      {status === "guest" ? <Button asChild><Link href="/reader/sign-in?next=%2Fsaved">Reader sign in <ArrowRight /></Link></Button> :
        <Button type="button" variant="outline" onClick={refresh}>Try again</Button>}
    </CardContent></Card>
  );

  const search = query.trim().toLocaleLowerCase();
  const visible = entries.filter(({ notice }) => !search || notice?.title.toLocaleLowerCase().includes(search) || notice?.content.toLocaleLowerCase().includes(search));

  return <>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <p className="flex items-center gap-2 text-sm font-medium"><Cloud className="size-4 text-primary" /> {entries.length} saved · Synced to your account</p>
      <div className="flex flex-wrap items-center gap-2">
      <Button asChild variant="ghost"><Link href="/reader/account">Account</Link></Button>
      {legacy.length > 0 && <Button type="button" variant="outline" disabled={busy} onClick={importBookmarks}><Import /> {busy ? "Importing…" : "Import browser bookmarks"}</Button>}
      </div>
    </div>
    {message && <p role="status" className="mb-3 rounded-lg bg-secondary px-3 py-2 text-sm">{message}</p>}
    {entries.length > 0 ? <>
      <div className="relative mb-4 max-w-sm"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
        <Input value={query} onChange={(event) => setQuery(event.target.value)} type="search" aria-label="Filter saved notices" placeholder="Filter saved notices…" className="pl-9" />
      </div>
      {visible.length ? <ul className="grid gap-3 sm:grid-cols-2">
        {visible.map(({ id, notice }) => <li key={id}>
          <Card className="h-full shadow-none"><CardContent className="flex h-full items-start justify-between gap-3 p-4">
            <div className="min-w-0">
              {notice ? <>
                <div className="mb-2 flex flex-wrap items-center gap-2"><CategoryBadge category={notice.category} /><time dateTime={notice.date} className="text-xs text-muted-foreground">{formatNoticeDate(notice.date)}</time></div>
                <Link className="break-words text-lg font-semibold hover:underline" href={"/notices/" + encodeURIComponent(id)}>{notice.title}</Link>
                <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{notice.content}</p>
              </> : <p className="inline-flex items-center gap-2 text-sm text-muted-foreground"><CloudOff className="size-4" /> This notice is no longer public.</p>}
            </div>
            <BookmarkButton id={id} compact />
          </CardContent></Card>
        </li>)}
      </ul> : <p role="status" className="text-sm text-muted-foreground">No saved notices match that search.</p>}
    </> : <Card className="shadow-none"><CardContent className="space-y-3 p-7">
      <h2 className="text-lg font-semibold">No saved notices yet</h2>
      <p className="text-sm text-muted-foreground">Use the bookmark button on a notice to add it to this list.</p>
      <Button asChild><Link href="/notices">Browse notices <ArrowRight /></Link></Button>
    </CardContent></Card>}
  </>;
}
