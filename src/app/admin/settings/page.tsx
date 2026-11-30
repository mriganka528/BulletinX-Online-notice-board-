import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { hasLocalAuthSchema } from "@/lib/local-auth-schema";
import { smtpConfigured } from "@/lib/identity-config";
import { requireAdmin } from "@/lib/auth";
import prismadb from "@/lib/prismadb";
import { WorkspaceHeading } from "../components/WorkspaceHeading";
import { SettingsActions, ThemeSettings } from "./settings-actions";

export const metadata: Metadata = { title: "Workspace settings" };

export default async function SettingsPage() {
  const [admin, localAuth] = await Promise.all([requireAdmin(), hasLocalAuthSchema()]);
  const team = await prismadb.admin.findMany({
    select: { id: true, firstName: true, lastName: true, email: true, clerkId: true, ...(localAuth && { emailVerifiedAt: true as const }), _count: { select: { Notice: true, AdminSubscribedUser: true } } },
    orderBy: [{ firstName: "asc" }, { id: "asc" }],
  });

  return <>
    <WorkspaceHeading title="Settings" description="Manage your account, appearance, and publishing team." />
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Card className="shadow-none"><CardHeader className="pb-4"><CardTitle className="text-lg">Your account</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-full bg-secondary font-semibold">{admin.firstName[0]?.toUpperCase()}{admin.lastName[0]?.toUpperCase()}</span>
            <div className="min-w-0"><p className="font-semibold">{[admin.firstName, admin.middleName, admin.lastName].filter(Boolean).join(" ")}</p><p className="break-all text-sm text-muted-foreground">{admin.email}</p></div>
          </div>
          <SettingsActions action="remove" adminId={admin.id} noticeCount={team.find((member) => member.id === admin.id)?._count.Notice ?? 0} />
        </CardContent>
      </Card>
      <Card className="shadow-none"><CardHeader className="pb-4"><CardTitle className="text-lg">Appearance</CardTitle></CardHeader>
        <CardContent><ThemeSettings /></CardContent>
      </Card>
      <Card className="min-w-0 shadow-none xl:col-span-2">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-4"><CardTitle className="text-lg">Publishing team</CardTitle>{localAuth && smtpConfigured() && <SettingsActions action="invite" />}</CardHeader>
        <Table>
          <TableHeader className="bg-muted/60"><TableRow><TableHead className="px-6">Admin</TableHead><TableHead>Email status</TableHead><TableHead className="hidden sm:table-cell">Notices</TableHead><TableHead className="hidden md:table-cell">Subscribers contacted</TableHead></TableRow></TableHeader>
          <TableBody>{team.map((member) => <TableRow key={member.id}>
            <TableCell className="px-6"><p className="font-semibold">{member.firstName} {member.lastName} {member.id === admin.id && <span className="text-xs font-normal text-muted-foreground">(you)</span>}</p><p className="break-all text-xs text-muted-foreground">{member.email}</p></TableCell>
            <TableCell><Badge variant={member.clerkId || ("emailVerifiedAt" in member && member.emailVerifiedAt) ? "secondary" : "outline"}>{member.clerkId ? "Clerk account" : ("emailVerifiedAt" in member && member.emailVerifiedAt) ? "Verified" : "Pending"}</Badge></TableCell>
            <TableCell className="hidden sm:table-cell">{member._count.Notice}</TableCell><TableCell className="hidden md:table-cell">{member._count.AdminSubscribedUser}</TableCell>
          </TableRow>)}</TableBody>
        </Table>
      </Card>
    </div>
  </>;
}
