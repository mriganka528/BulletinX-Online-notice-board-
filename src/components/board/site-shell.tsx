import Link from "next/link";
import { Rss } from "lucide-react";
import { Brand } from "./brand";
import { QuickFindProvider } from "./quick-find";
import { SavedProvider } from "./saved-provider";
import { SiteHeader } from "./site-header";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <SavedProvider><QuickFindProvider scope="public">
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main id="main-content" className="flex-1">{children}</main>
        <footer className="mt-16 border-t bg-muted/50 sm:mt-24">
          <div className="page-wrap flex flex-col gap-7 py-8 sm:flex-row sm:items-center sm:justify-between">
            <Brand />
            <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
              <Link className="hover:text-foreground" href="/notices">Notice board</Link>
              <Link className="hover:text-foreground" href="/about">About</Link>
              <Link className="hover:text-foreground" href="/newsletter">Email updates</Link>
              <Link className="hover:text-foreground" href="/display">Notice display</Link>
              <a className="inline-flex items-center gap-1.5 hover:text-foreground" href="/feed.xml"><Rss className="size-3.5" /> RSS</a>
            </nav>
          </div>
        </footer>
      </div>
    </QuickFindProvider></SavedProvider>
  );
}
