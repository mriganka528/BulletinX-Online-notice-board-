"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, KeyRound, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Mode = "sign-in" | "forgot" | "reset";
const copy = {
  "sign-in": { title: "Admin sign in", description: "Sign in to manage your campus notice board.", action: "Sign in" },
  forgot: { title: "Forgot password?", description: "Enter your admin email to request a password reset link.", action: "Send reset link" },
  reset: { title: "Reset password", description: "Choose a new password for your admin account.", action: "Save password" },
};

export function AuthForm({ mode, initialToken = "", nextPath = "", initialMessage = "", initialError = "" }: { mode: Mode; initialToken?: string; nextPath?: string; initialMessage?: string; initialError?: string }) {
  const router = useRouter();
  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);
  const details = copy[mode];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    setMessage("");
    const endpoint = mode === "sign-in" ? "/api/auth/sign-in" : mode === "forgot" ? "/api/auth/forgot-password" : "/api/auth/reset-password";
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Request failed.");
      if (mode === "sign-in") { router.replace(nextPath || "/admin"); router.refresh(); return; }
      setMessage(result.message || "Request completed.");
      setFinished(mode === "reset");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Request failed.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <span className="mb-5 grid size-11 place-items-center rounded-xl bg-secondary text-secondary-foreground"><KeyRound className="size-5" /></span>
    <h1 className="editorial text-[2.7rem] leading-tight">{details.title}</h1>
    <p className="mb-6 mt-2 text-sm leading-relaxed text-muted-foreground">{details.description}</p>
    <form onSubmit={submit} aria-busy={busy} className="space-y-4">
      {mode === "reset" && (initialToken ? <input type="hidden" name="token" value={initialToken} /> : <div className="space-y-1.5"><Label htmlFor="auth-token">Reset token</Label><Input id="auth-token" name="token" required /></div>)}
      {mode !== "reset" && <div className="space-y-1.5"><Label htmlFor="auth-email">Email address</Label><Input id="auth-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>}
      {mode !== "forgot" && <div className="space-y-1.5">
        <Label htmlFor="auth-password">{mode === "sign-in" ? "Password" : "New password"}</Label>
        <Input id="auth-password" name="password" type="password" autoComplete={mode === "sign-in" ? "current-password" : "new-password"} minLength={mode === "reset" ? 12 : undefined} maxLength={128} required />
        {mode === "reset" && <p className="text-xs text-muted-foreground">Use at least 12 characters.</p>}
      </div>}
      {error && <p role="alert" className="rounded-lg border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {message && <p role="status" className="rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">{message}</p>}
      {!finished && <Button disabled={busy} type="submit" className="w-full">{busy ? "Please wait…" : details.action}<ArrowRight /></Button>}
    </form>
    <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm font-medium">
      {mode === "sign-in" ? <><Link href="/forgot-password" className="hover:underline">Forgot password?</Link><Link href="/register-admin" className="text-muted-foreground hover:underline">First admin setup</Link></> :
        <Link href="/sign-in" className="inline-flex items-center gap-1.5 hover:underline"><ArrowLeft className="size-4" /> Back to sign in</Link>}
    </div>
  </>;
}

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  return <div>
    <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={async () => {
      setBusy(true);
      setError(false);
      try {
        const response = await fetch("/api/auth/sign-out", { method: "POST" });
        if (!response.ok) throw new Error();
        router.replace("/sign-in");
        router.refresh();
      } catch { setError(true); setBusy(false); }
    }} className="h-7 gap-1.5 px-1 text-xs text-muted-foreground"><LogOut className="size-3.5" />{busy ? "Signing out…" : "Sign out"}</Button>
    {error && <p role="alert" className="text-xs text-destructive">Could not sign out. Try again.</p>}
  </div>;
}
