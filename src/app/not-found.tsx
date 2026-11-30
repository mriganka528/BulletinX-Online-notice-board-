import Link from "next/link";
import { ArrowRight, FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/board/site-shell";

export default function NotFound() {
  return <SiteShell><div className="page-wrap py-20 sm:py-28">
    <FileQuestion className="mb-5 size-9 text-muted-foreground" />
    <h1 className="editorial text-5xl">Page unavailable</h1>
    <p className="mt-4 text-muted-foreground">The address may have changed, or the notice may no longer be published.</p>
    <Button asChild className="mt-6"><Link href="/notices">Back to notice board <ArrowRight /></Link></Button>
  </div></SiteShell>;
}
