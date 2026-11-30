"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Building2, Plus, Shield, UserMinus, UserPlus } from "lucide-react";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Admin = { id: string; firstName: string; lastName: string; email: string };
type Props = { action: "create" } | { action: "manage"; current: string; teamId: string; owner: Admin; members: Admin[]; canManage: boolean };
const fullName = (admin: Admin) => [admin.firstName, admin.lastName].filter(Boolean).join(" ");

export function TeamForms(props: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmation, confirm] = useState<{ action: "transfer" | "remove"; admin: Admin }>();

  async function submit(body: Record<string, unknown>) {
    setPending(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/teams", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, ...(props.action === "manage" && { teamId: props.teamId }) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not update teams.");
      if (props.action === "create") window.location.assign("/admin/teams");
      else {
        confirm(undefined);
        setMessage("Team membership updated.");
        router.refresh();
      }
      return true;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not update teams.");
      return false;
    } finally { setPending(false); }
  }

  async function onFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (await submit({ action: props.action === "create" ? "create" : "add", ...values })) form.reset();
  }

  if (props.action === "create") return (
    <Card className="shadow-none">
      <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="size-4 text-primary" /> Create a team</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={onFormSubmit} className="space-y-3">
          <Label htmlFor="team-name">Team name</Label>
          <Input id="team-name" name="name" required minLength={2} maxLength={80} />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={pending}><Plus /> Create team</Button>
        </form>
      </CardContent>
    </Card>
  );

  return (
    <Card className="shadow-none">
      <CardHeader><CardTitle className="break-words">{props.current} members</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {props.canManage && <form onSubmit={onFormSubmit} className="space-y-2 border-b pb-4">
          <Label htmlFor="team-email">Add an existing administrator</Label>
          <div className="flex flex-wrap gap-2 sm:flex-nowrap">
            <Input type="email" id="team-email" name="email" placeholder="Email address" required maxLength={254} />
            <Button type="submit" disabled={pending}><UserPlus /> Add member</Button>
          </div>
        </form>}
        {message && <p role="status" className="text-sm text-primary">{message}</p>}
        {error && !confirmation && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <ul className="divide-y">
          {[props.owner, ...props.members].map((admin) => {
            const owner = admin.id === props.owner.id;
            return <li key={admin.id} className="flex flex-wrap items-center gap-2 py-3">
              <div className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{fullName(admin)}</span>
                <span className="block break-all text-xs text-muted-foreground">{admin.email}</span>
              </div>
              <Badge variant={owner ? "secondary" : "outline"}>{owner ? "Owner" : "Publisher"}</Badge>
              {props.canManage && !owner && <>
                <Button type="button" variant="ghost" size="icon" aria-label={"Transfer ownership to " + fullName(admin)} title="Transfer ownership"
                  onClick={() => { setError(""); confirm({ action: "transfer", admin }); }}><Shield /></Button>
                <Button type="button" variant="ghost" size="icon" aria-label={"Remove " + fullName(admin)} title="Remove member"
                  onClick={() => { setError(""); confirm({ action: "remove", admin }); }}><UserMinus /></Button>
              </>}
            </li>;
          })}
        </ul>
        <AlertDialog open={Boolean(confirmation)} onOpenChange={(open) => { if (!open && !pending) confirm(undefined); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{confirmation?.action === "transfer" ? "Transfer ownership?" : "Remove team member?"}</AlertDialogTitle>
              <AlertDialogDescription>
                {confirmation?.action === "transfer" ? fullName(confirmation.admin) + " will manage this team. You will remain a publisher." :
                  confirmation && fullName(confirmation.admin) + " will lose access to this workspace. Their notices stay in the team."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
              <Button type="button" disabled={pending} onClick={() => {
                if (confirmation) void submit({ action: confirmation.action, adminId: confirmation.admin.id });
              }}>{confirmation?.action === "transfer" ? "Transfer ownership" : "Remove member"}</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
