"use client";
import { Button } from "@/components/ui/button";

export default function WorkspaceError({ reset }: { reset: () => void }) {
  return <div role="alert" className="space-y-3 rounded-xl border bg-card p-6">
    <h1 className="workspace-title">Workspace unavailable</h1>
    <p className="text-muted-foreground">The workspace could not load. Try again in a moment.</p>
    <Button onClick={reset}>Retry</Button>
  </div>;
}
