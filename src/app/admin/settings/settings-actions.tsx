"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { AppearanceOptions } from "@/components/board/appearance";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import UserForm from "@/app/(adminRegistration)/register-admin/componenets/UserForm";

export function ThemeSettings() {
  return <AppearanceOptions />;
}

export function SettingsActions(props: { action: "invite" } | { action: "remove"; adminId: string; noticeCount: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  if (props.action === "invite") return <div>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button type="button" variant="outline"><Plus /> Add admin</Button></DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-auto">
        <DialogTitle>Add an administrator</DialogTitle><DialogDescription>The new administrator must verify their email before signing in.</DialogDescription>
        <UserForm inWorkspace onCreated={(message) => { setOpen(false); setMessage(message); }} />
      </DialogContent>
    </Dialog>
    {message && <p role="status" className="mt-2 max-w-64 text-sm text-muted-foreground">{message}</p>}
  </div>;

  const { adminId, noticeCount } = props;

  async function remove() {
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/remove-registered-admin", {
        method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: adminId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not remove your account.");
      router.replace("/sign-in");
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not remove your account.");
      setBusy(false);
    }
  }

  return <AlertDialog onOpenChange={(open) => { if (!open) setError(""); }}>
    <AlertDialogTrigger asChild><Button variant="outline" className="text-destructive hover:text-destructive"><Trash2 /> Delete my admin account</Button></AlertDialogTrigger>
    <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete your admin account?</AlertDialogTitle>
      <AlertDialogDescription>Your account and {noticeCount} {noticeCount === 1 ? "notice you own" : "notices you own"} will be permanently removed.</AlertDialogDescription>
    </AlertDialogHeader>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <AlertDialogFooter><AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel><Button type="button" variant="destructive" disabled={busy} onClick={remove}>{busy ? "Deleting…" : "Delete account"}</Button></AlertDialogFooter></AlertDialogContent>
  </AlertDialog>;
}
