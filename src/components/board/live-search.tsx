"use client";

import { LoaderCircle, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const delay = 180;
const SearchContext = createContext<{ draft: string; setDraft: (value: string) => void; pending: boolean } | null>(null);

export function LiveSearchForm({ action, initialQuery, className, children }: {
  action: string; initialQuery: string; className?: string; children: React.ReactNode;
}) {
  const router = useRouter();
  const urlQuery = useSearchParams().toString();
  const [draft, setDraft] = useState(initialQuery);
  const [pending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const composing = useRef(false);
  const committedUrl = useRef(urlQuery);
  const requestedUrls = useRef(new Set<string>());

  useEffect(() => {
    if (urlQuery === committedUrl.current) return;
    committedUrl.current = urlQuery;

    // A response may arrive while the reader is still typing.
    if (requestedUrls.current.delete(urlQuery)) return;

    window.clearTimeout(timer.current);
    requestedUrls.current.clear();
    setDraft(initialQuery);
  }, [initialQuery, urlQuery]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function submit() {
    window.clearTimeout(timer.current);
    if (!form.current) return;

    const params = new URLSearchParams();
    for (const [key, field] of new FormData(form.current)) {
      const value = typeof field === "string" ? field.trim() : "";
      if (!value || key === "page" || value === "any/all" && key !== "q") continue;
      if (key === "sort" && value === "recent") continue;
      params.append(key, value);
    }

    const query = params.toString();
    // When another search is in flight, returning to the committed value
    // must still supersede that request.
    if (query === committedUrl.current && !requestedUrls.current.size) return;
    if (requestedUrls.current.size >= 16) {
      const oldest = requestedUrls.current.values().next().value;
      if (oldest !== undefined) requestedUrls.current.delete(oldest);
    }
    requestedUrls.current.add(query);
    const destination = query ? action + "?" + query : action;
    startTransition(() => router.replace(destination, { scroll: false }));
  }

  function schedule() {
    window.clearTimeout(timer.current);
    if (!composing.current) timer.current = window.setTimeout(submit, delay);
  }

  return (
    <SearchContext.Provider value={{ draft, setDraft, pending }}>
      <form ref={form} action={action} method="get" className={className}
        onChange={schedule}
        onCompositionStart={() => { composing.current = true; window.clearTimeout(timer.current); }}
        onCompositionEnd={() => { composing.current = false; schedule(); }}
        onSubmit={(event) => { event.preventDefault(); if (!composing.current) submit(); }}>
        {children}
        <span role="status" className="sr-only">{pending ? "Updating results…" : ""}</span>
        <noscript><Button type="submit">Apply filters</Button></noscript>
      </form>
    </SearchContext.Provider>
  );
}

export function LiveSearchInput({ id, label, placeholder, className }: {
  id: string; label: string; placeholder: string; className?: string;
}) {
  const state = useContext(SearchContext);
  if (!state) throw new Error("LiveSearchInput must be used inside LiveSearchForm.");
  const { draft, setDraft, pending } = state;

  return (
    <div className="relative">
      <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input id={id} aria-label={label} name="q" type="search" maxLength={160} value={draft}
        onChange={(event) => setDraft(event.target.value)} placeholder={placeholder}
        className={cn("pl-9", pending && "pr-9", className)} />
      {pending && <LoaderCircle aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />}
    </div>
  );
}
