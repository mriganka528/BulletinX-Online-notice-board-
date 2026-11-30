import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function WorkspaceNotFound() {
  return <div className="space-y-4 rounded-xl border bg-card p-6">
    <h1 className="workspace-title">Notice unavailable</h1>
    <p className="text-muted-foreground">The notice may have been removed, or it belongs to another author.</p>
    <Button asChild variant="outline"><Link href="/admin/notices"><ArrowLeft /> All notices</Link></Button>
  </div>;
}
