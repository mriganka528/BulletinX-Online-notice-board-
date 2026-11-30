import type { Metadata } from "next";
import { Bookmark } from "lucide-react";
import { BrandMark } from "@/components/board/brand";
import { SavedNotices } from "./saved-notices";

export const metadata: Metadata = { title: "Saved notices", robots: { index: false, follow: true } };

export default function SavedPage() {
  return <div className="page-wrap max-w-[980px] pt-8 sm:pt-12">
    <header className="paper-decoration relative mb-6 isolate flex items-start justify-between gap-4 overflow-hidden rounded-[1.6rem] bg-[var(--panel)] p-6 text-[var(--panel-text)] sm:p-9">
      <div>
        <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[var(--panel-accent)]"><Bookmark className="size-4" /> Reading list</div>
        <h1 className="editorial text-[clamp(2.5rem,8vw,4.5rem)] leading-none">Saved notices</h1>
        <p className="mt-3 text-sm text-[var(--panel-muted)]">Find your bookmarks on any device when you sign in.</p>
      </div>
      <BrandMark className="size-14 sm:size-20 sm:p-3" />
    </header>
    <SavedNotices />
  </div>;
}
