"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function Newsletter() {
  const [status, setStatus] = useState({ kind: "idle", message: "" });

  async function subscribe(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setStatus({ kind: "pending", message: "" });
    try {
      const response = await fetch("/api/create-user", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.errors?.[0]?.message || result.message || "Could not subscribe.");
      setStatus({ kind: "success", message: "You’re on the list for BulletinX updates." });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Could not subscribe. Please try again." });
    }
  }

  return <Card className="rounded-[1.35rem] shadow-none"><CardContent className="p-6 sm:p-9">
    {status.kind === "success" ? <div role="status" className="py-8">
      <CheckCircle2 className="mb-4 size-8 text-primary" /><h2 className="text-xl font-semibold">Subscription saved</h2><p className="mt-2 text-muted-foreground">{status.message}</p>
    </div> : <>
      <h2 className="text-2xl font-semibold tracking-tight">Subscribe to email updates</h2>
      <form className="mt-6 space-y-4" onSubmit={subscribe} aria-busy={status.kind === "pending"}>
        <div className="space-y-1.5"><Label htmlFor="subscriber-name">Name</Label><Input id="subscriber-name" name="name" autoComplete="name" minLength={3} maxLength={100} required /></div>
        <div className="space-y-1.5"><Label htmlFor="subscriber-email">Email address</Label><Input id="subscriber-email" name="email" autoComplete="email" type="email" maxLength={254} required /></div>
        <div className="space-y-1.5"><Label htmlFor="subscriber-feedback">Feedback <span className="font-normal text-muted-foreground">(optional)</span></Label><Textarea id="subscriber-feedback" name="feedback" rows={3} maxLength={1000} /></div>
        {status.kind === "error" && <p role="alert" className="text-sm text-destructive">{status.message}</p>}
        <Button type="submit" className="w-full" disabled={status.kind === "pending"}>{status.kind === "pending" ? "Subscribing…" : "Subscribe"} <ArrowRight /></Button>
      </form>
    </>}
  </CardContent></Card>;
}
