import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Building2, UsersRound } from "lucide-react";
import prisma from "@/lib/prismadb";
import { getWorkspaceContext } from "@/lib/workspaces";
import { Card, CardContent } from "@/components/ui/card";
import { WorkspaceHeading } from "../components/WorkspaceHeading";
import { TeamForms } from "./team-forms";

export const metadata: Metadata = { title: "Teams" };

export default async function TeamsPage() {
  const workspace = await getWorkspaceContext();
  if (!workspace) redirect("/sign-in");

  const profile = { id: true, firstName: true, lastName: true, email: true } as const;
  const selected = workspace.selected ? await prisma.team.findFirst({
    where: { id: workspace.selected.id, OR: [
      { ownerId: workspace.admin.id }, { members: { some: { adminId: workspace.admin.id } } },
    ] },
    select: {
      id: true, name: true, owner: { select: profile },
      members: { select: { admin: { select: profile } }, orderBy: { createdAt: "asc" } },
    },
  }) : null;

  return <>
    <WorkspaceHeading title="Teams" description="Give each publishing team its own notices, queue, and public board." />
    {!workspace.enabled ? (
      <Card className="shadow-none"><CardContent className="flex items-center gap-3 p-5">
        <Building2 className="size-5 text-primary" />
        <p className="text-sm">Teams will be available after the database update. You can still use the General board.</p>
      </CardContent></Card>
    ) : (
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
        <TeamForms action="create" />
        {selected ? <TeamForms action="manage" current={selected.name} teamId={selected.id} owner={selected.owner}
          members={selected.members.map(({ admin }) => admin)} canManage={selected.owner.id === workspace.admin.id} /> :
          <Card className="shadow-none"><CardContent className="space-y-3 p-6">
            <UsersRound className="size-7 text-primary" />
            <h2 className="text-lg font-semibold">Select a team to manage its members</h2>
            <p className="text-sm text-muted-foreground">The General board contains notices published outside team workspaces.</p>
          </CardContent></Card>}
      </div>
    )}
  </>;
}
