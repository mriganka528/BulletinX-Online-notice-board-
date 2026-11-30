"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Mail, MoreHorizontal, Trash2, UserRound } from "lucide-react";
import type { Subscriber } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatNoticeDate } from "@/lib/notice-presentation";

type Action = { kind: "email" | "remove" | "details"; user: Subscriber };
export default function UserManagement({ subscribers, deliveryAvailable }: { subscribers: Subscriber[]; deliveryAvailable: boolean }) {
  const router = useRouter();
  const [action, setAction] = useState<Action>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function select(next?: Action) {
    if (busy) return;
    setAction(next);
    setError("");
  }

  async function request(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!action || busy || action.kind === "details") return;
    const sending = action.kind === "email";
    const fields = event ? Object.fromEntries(new FormData(event.currentTarget)) : {};
    const body = sending ? { ...fields, emailAddress: action.user.email } : { user_id: action.user.id };
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(sending ? "/api/send-mail" : "/api/remove-user", {
        method: sending ? "POST" : "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.errors?.[0]?.message || result.message || "Request failed.");
      setAction(undefined);
      setMessage(sending ? "Email sent." : "Subscriber removed.");
      if (!sending) router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Request failed.");
    } finally { setBusy(false); }
  }

  return <>
    {message && <p role="status" className="mb-3 rounded-lg bg-secondary p-3 text-sm">{message}</p>}
    <Card className="shadow-none">
      {subscribers.length ? <Table>
        <TableHeader className="bg-muted/60"><TableRow><TableHead className="px-4">Subscriber</TableHead><TableHead className="hidden sm:table-cell">Joined</TableHead><TableHead className="hidden md:table-cell">Feedback</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
        <TableBody>{subscribers.map((user) => <TableRow key={user.id}>
          <TableCell className="px-4"><p className="font-semibold">{user.name}</p><p className="max-w-[60vw] break-all text-xs text-muted-foreground">{user.email}</p></TableCell>
          <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">{formatNoticeDate(user.createdAt)}</TableCell>
          <TableCell className="hidden max-w-52 text-muted-foreground md:table-cell"><span className="line-clamp-2">{user.feedback || "—"}</span></TableCell>
          <TableCell className="text-right">
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={"Actions for " + user.name}><MoreHorizontal /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => select({ kind: "details", user })}><UserRound /> View details</DropdownMenuItem>
                {deliveryAvailable && <DropdownMenuItem onSelect={() => select({ kind: "email", user })}><Mail /> Compose email</DropdownMenuItem>}
                <DropdownMenuItem asChild><a href={"mailto:" + user.email}><Mail /> Open email app</a></DropdownMenuItem>
                <DropdownMenuItem onSelect={() => select({ kind: "remove", user })} className="text-destructive"><Trash2 /> Remove subscriber</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </TableCell>
        </TableRow>)}</TableBody>
      </Table> : <CardContent className="py-6 text-sm text-muted-foreground">No subscribers match these filters.</CardContent>}
    </Card>
    <Dialog open={action?.kind === "email" || action?.kind === "details"} onOpenChange={(open) => { if (!open) select(); }}>
      <DialogContent>
        <DialogTitle>{action?.kind === "email" ? "Compose email" : "Subscriber details"}</DialogTitle>
        <DialogDescription>{action?.user.email}</DialogDescription>
        {action?.kind === "details" && <div className="space-y-2 text-sm">
          <p className="font-semibold">{action.user.name}</p><p className="text-muted-foreground">Joined {formatNoticeDate(action.user.createdAt)}</p>
          <p className="whitespace-pre-wrap break-words">{action.user.feedback || "No feedback provided."}</p>
        </div>}
        {action?.kind === "email" && <form onSubmit={request} className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="mail-subject">Subject</Label><Input id="mail-subject" name="subject" maxLength={200} required /></div>
          <div className="space-y-1.5"><Label htmlFor="mail-message">Message</Label><Textarea id="mail-message" name="message" maxLength={10000} rows={6} required /></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button disabled={busy} type="submit">{busy ? "Sending…" : "Send email"}</Button>
        </form>}
      </DialogContent>
    </Dialog>
    <AlertDialog open={action?.kind === "remove"} onOpenChange={(open) => { if (!open) select(); }}>
      <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Remove subscriber?</AlertDialogTitle><AlertDialogDescription>{action?.user.email} will be removed from the subscription list.</AlertDialogDescription></AlertDialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter><AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel><Button variant="destructive" disabled={busy} onClick={() => request()}>{busy ? "Removing…" : "Remove subscriber"}</Button></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}
