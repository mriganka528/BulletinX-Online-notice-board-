"use client";

import { useState } from "react";
import { useClerk } from "@clerk/nextjs";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ReaderSignOut() {
  const clerk = useClerk();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function signOut() {
    setBusy(true);
    setError(false);
    try { await clerk.signOut({ redirectUrl: "/" }); }
    catch { setError(true); setBusy(false); }
  }

  return <div>
    <Button type="button" variant="outline" disabled={busy} onClick={signOut}><LogOut /> {busy ? "Signing out…" : "Sign out"}</Button>
    {error && <p role="alert" className="mt-2 text-sm text-destructive">Could not sign out. Try again.</p>}
  </div>;
}
