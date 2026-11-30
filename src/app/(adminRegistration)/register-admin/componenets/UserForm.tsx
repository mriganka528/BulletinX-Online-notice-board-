"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function UserForm({ inWorkspace = false, onCreated }: { inWorkspace?: boolean; onCreated?: (message: string) => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = Object.fromEntries(new FormData(event.currentTarget));
      const response = await fetch("/api/register-admin", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not create the account.");
      if (inWorkspace) { onCreated?.(result.message); router.refresh(); }
      else router.replace("/sign-in?registered=1");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not create the account.");
    } finally { setBusy(false); }
  }

  return <form onSubmit={submit} aria-busy={busy} className="space-y-4">
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1.5"><Label htmlFor="admin-first-name">First name</Label><Input id="admin-first-name" name="firstName" autoComplete="given-name" maxLength={80} required /></div>
      <div className="space-y-1.5"><Label htmlFor="admin-last-name">Last name</Label><Input id="admin-last-name" name="lastName" autoComplete="family-name" maxLength={80} required /></div>
    </div>
    <div className="space-y-1.5"><Label htmlFor="admin-middle-name">Middle name <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="admin-middle-name" name="middleName" autoComplete="additional-name" maxLength={80} /></div>
    <div className="space-y-1.5"><Label htmlFor="admin-account-email">Email address</Label><Input id="admin-account-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>
    <div className="space-y-1.5"><Label htmlFor="admin-account-password">Password</Label><Input id="admin-account-password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /><p className="text-xs text-muted-foreground">Use at least 12 characters.</p></div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button type="submit" className="w-full" disabled={busy}>{busy ? "Creating account…" : "Create admin account"} <ArrowRight /></Button>
    {!inWorkspace && <Link href="/sign-in" className="inline-block text-sm font-medium hover:underline">Back to sign in</Link>}
  </form>;
}
