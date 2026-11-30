"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export function DeleteNotice({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/delete-notice", {
        method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ notice_id: id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not delete this notice.");
      router.replace("/admin/notices");
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not delete this notice.");
      setBusy(false);
    }
  }

  return <AlertDialog onOpenChange={(open) => { if (!open) setError(""); }}>
    <AlertDialogTrigger asChild><Button variant="ghost" className="text-destructive hover:text-destructive"><Trash2 /> Delete notice</Button></AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader><AlertDialogTitle>Delete this notice?</AlertDialogTitle><AlertDialogDescription>The notice and its public page will be removed permanently.</AlertDialogDescription></AlertDialogHeader>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <AlertDialogFooter><AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel><Button type="button" variant="destructive" disabled={busy} onClick={remove}>{busy ? "Deleting…" : "Delete notice"}</Button></AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}
