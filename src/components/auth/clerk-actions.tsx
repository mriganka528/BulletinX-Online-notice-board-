"use client";

import { useState } from "react";
import { SignIn, useClerk } from "@clerk/nextjs";
import { ArrowRight, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ExistingAdminSignIn({ nextPath }: { nextPath: string }) {
  return <div className="min-w-0 [&>div]:w-full">
    <SignIn
      routing="path"
      path="/sign-in"
      forceRedirectUrl={nextPath}
      appearance={{
        variables: {
          colorPrimary: "hsl(var(--primary))",
          colorText: "hsl(var(--foreground))",
          colorTextSecondary: "hsl(var(--muted-foreground))",
          colorBackground: "hsl(var(--card))",
          colorInputBackground: "hsl(var(--background))",
          colorInputText: "hsl(var(--foreground))",
          borderRadius: "0.6rem",
        },
        elements: {
          rootBox: "w-full", cardBox: "w-full shadow-none border-0",
          card: "w-full p-0 shadow-none", header: "hidden",
          footer: "hidden", formButtonPrimary: "font-semibold",
        },
      }}
    />
  </div>;
}

export function ClerkAccountSignOut({ full = false }: { full?: boolean }) {
  const clerk = useClerk();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function endSession() {
    setBusy(true);
    setError(false);
    try {
      const response = await fetch("/api/auth/sign-out", { method: "POST" });
      if (!response.ok) throw new Error();
      await clerk.signOut({ redirectUrl: "/sign-in" });
    } catch { setError(true); setBusy(false); }
  }
  return <div>
    <Button type="button" disabled={busy} variant={full ? "default" : "ghost"} size={full ? "default" : "sm"} onClick={endSession} className={full ? "" : "h-7 gap-1.5 px-1 text-xs text-muted-foreground"}>
      {busy ? "Signing out…" : full ? "Switch account" : "Sign out"}{full ? <ArrowRight /> : <LogOut className="size-3.5" />}
    </Button>
    {error && <p role="alert" className="mt-1 text-xs text-destructive">Could not sign out. Try again.</p>}
  </div>;
}
