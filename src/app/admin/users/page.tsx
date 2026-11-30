import type { Metadata } from "next";
import Link from "next/link";
import { LiveSearchForm, LiveSearchInput } from "@/components/board/live-search";
import { ArrowLeft, ArrowRight, Download } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import UserManagement from "./componenets/UserManagement";
import { smtpConfigured } from "@/lib/identity-config";
import prismadb from "@/lib/prismadb";
import { WorkspaceHeading } from "../components/WorkspaceHeading";

export const metadata: Metadata = { title: "Subscribers" };

export default async function SubscribersPage({ searchParams }: { searchParams: Promise<{ q?: string; month?: string; page?: string }> }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 160) : "";
  const month = typeof params.month === "string" && /^[0-9]{4}-(0[1-9]|1[0-2])$/.test(params.month) ? params.month : "";
  const start = month ? new Date(month + "-01T00:00:00Z") : null;
  const end = start ? new Date(start) : null;
  if (end) end.setUTCMonth(end.getUTCMonth() + 1);
  const pageSize = 25;
  const requested = Math.max(1, Math.min(10000, Number.parseInt(params.page ?? "", 10) || 1));
  const where: Prisma.SubscriberWhereInput = {
    ...(q && { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] }),
    ...(start && end && { createdAt: { gte: start, lt: end } }),
  };
  const load = (page: number) => prismadb.subscriber.findMany({ where, skip: (page - 1) * pageSize, take: pageSize, orderBy: [{ createdAt: "desc" }, { id: "desc" }] });
  const [total, initial] = await Promise.all([prismadb.subscriber.count({ where }), load(requested)]);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requested, pages);
  const list = page === requested ? initial : await load(page);

  function href(next: number) {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (month) query.set("month", month);
    if (next > 1) query.set("page", String(next));
    return "/admin/users?" + query.toString();
  }

  return <>
    <WorkspaceHeading title="Subscribers" description="Manage email subscriptions and contact individual subscribers.">
      <Button asChild variant="outline"><a href="/api/admin/subscribers/export"><Download /> Export CSV</a></Button>
    </WorkspaceHeading>
    <Card className="mb-5 shadow-none"><CardContent className="p-4 sm:p-5">
      <LiveSearchForm initialQuery={q} action="/admin/users" className="flex flex-wrap items-end gap-3">
        <div className="min-w-[min(100%,13rem)] flex-1 space-y-1.5">
          <Label htmlFor="subscriber-search">Search</Label>
          <LiveSearchInput id="subscriber-search" label="Search subscribers" placeholder="Name or email" />
        </div>
        <div className="space-y-1.5"><Label htmlFor="subscriber-month">Joined in</Label><Input key={month} id="subscriber-month" name="month" type="month" defaultValue={month} /></div>
        {(q || month) && <Button asChild variant="ghost"><Link href="/admin/users">Clear</Link></Button>}
      </LiveSearchForm>
    </CardContent></Card>
    <p aria-live="polite" className="mb-3 text-sm text-muted-foreground">{total} {total === 1 ? "subscriber" : "subscribers"}</p>
    <UserManagement subscribers={list} deliveryAvailable={smtpConfigured()} />
    {pages > 1 && <nav className="mt-5 flex flex-wrap items-center gap-3" aria-label="Subscriber pages">
      {page > 1 && <Button asChild variant="outline"><Link href={href(page - 1)}><ArrowLeft /> Previous</Link></Button>}
      <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
      {page < pages && <Button asChild variant="outline"><Link href={href(page + 1)}>Next <ArrowRight /></Link></Button>}
    </nav>}
  </>;
}
