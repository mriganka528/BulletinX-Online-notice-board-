"use client";

import dynamic from "next/dynamic";
import { Search } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const QuickFindDialog = dynamic(() => import("./quick-find-dialog"), { ssr: false });
const SearchContext = createContext<(() => void) | null>(null);

export function QuickFindProvider({ scope, children }: {
  scope: "public" | "admin"; children: React.ReactNode;
}) {
  const opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);

  const show = useCallback(() => {
    if (open) return;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(true);
  }, [open]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !event.altKey && !event.isComposing) {
        event.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [show]);

  return (
    <SearchContext.Provider value={show}>
      {children}
      {open && <QuickFindDialog scope={scope} close={(restoreFocus) => {
        setOpen(false);
        if (restoreFocus) requestAnimationFrame(() => opener.current?.focus());
      }} />}
    </SearchContext.Provider>
  );
}

export function QuickFindButton({ label = "Search notices", compact = false, shortcut = false, className }: {
  label?: string; compact?: boolean; shortcut?: boolean; className?: string;
}) {
  const show = useContext(SearchContext);
  return (
    <Button type="button" size={compact ? "icon" : "default"} variant="outline" onClick={show ?? undefined}
      aria-label={label} title={compact ? label : undefined} aria-haspopup="dialog"
      className={cn("gap-2.5 shadow-none", compact ? "shrink-0" : "justify-start", className)}>
      <Search />
      {!compact && <span>{label}</span>}
      {shortcut && <kbd aria-hidden className="ml-auto rounded border border-current/20 px-1.5 py-0.5 font-sans text-[10px] leading-none opacity-80">Ctrl K</kbd>}
    </Button>
  );
}
