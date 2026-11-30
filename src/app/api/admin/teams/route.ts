import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prismadb";
import { getWorkspaceContext, workspaceResponseCookie } from "@/lib/workspaces";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), name: z.string().trim().min(2).max(80) }),
  z.object({ action: z.literal("switch"), id: z.string().uuid().or(z.literal("")) }),
  z.object({ action: z.literal("add"), teamId: z.string().uuid(), email: z.string().trim().email().max(254) }),
  z.object({ action: z.literal("remove"), teamId: z.string().uuid(), adminId: z.string().min(1).max(100) }),
  z.object({ action: z.literal("transfer"), teamId: z.string().uuid(), adminId: z.string().min(1).max(100) }),
]);

export async function POST(request: Request) {
  try {
    const workspace = await getWorkspaceContext();
    if (!workspace) return NextResponse.json({ message: "Sign in required." }, { status: 401 });
    if (!workspace.enabled) return NextResponse.json({ message: "The team database update is required." }, { status: 503 });
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ message: "Check the team name or member details and try again." }, { status: 400 });
    const action = parsed.data;
    if (action.action === "create" || action.action === "switch") {
      if (action.action === "switch" && action.id && !workspace.teams.some((team) => team.id === action.id)) {
        return NextResponse.json({ message: "Team not available." }, { status: 404 });
      }
      const id = action.action === "switch" ? action.id : (await prisma.team.create({
        data: { name: action.name, ownerId: workspace.admin.id }, select: { id: true },
      })).id;
      const response = NextResponse.json({ success: true });
      response.cookies.set(workspaceResponseCookie(id));
      return response;
    }
    if (!workspace.selected || !workspace.canManageAllNotices) {
      return NextResponse.json({ message: "Only the owner can manage this team." }, { status: 403 });
    }
    if (workspace.selected.id !== action.teamId) return NextResponse.json({ message: "The workspace changed. Refresh and try again." }, { status: 409 });
    const teamId = workspace.selected.id;
    const ownerId = workspace.admin.id;
    const failure = await prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM "Team" WHERE id = ${teamId} AND "ownerId" = ${ownerId} FOR UPDATE
      `;
      if (!locked.length) return "The team owner changed. Refresh and try again.";
      if (action.action === "add") {
        const admin = await tx.admin.findFirst({
          where: { email: { equals: action.email, mode: "insensitive" } }, select: { id: true },
        });
        if (!admin) return "No existing administrator uses that email.";
        if (admin.id === ownerId) return "The owner already has access.";
        await tx.teamMember.upsert({
          where: { teamId_adminId: { teamId, adminId: admin.id } }, create: { teamId, adminId: admin.id }, update: {},
        });
        return null;
      }
      const member = await tx.teamMember.findUnique({ where: { teamId_adminId: { teamId, adminId: action.adminId } } });
      if (!member || member.adminId === ownerId) return "That administrator is not a removable member.";
      await tx.teamMember.delete({ where: { teamId_adminId: { teamId, adminId: member.adminId } } });
      if (action.action === "transfer") {
        await tx.team.update({ where: { id: teamId }, data: { ownerId: member.adminId } });
        await tx.teamMember.upsert({
          where: { teamId_adminId: { teamId, adminId: ownerId } }, create: { teamId, adminId: ownerId }, update: {},
        });
      }
      return null;
    });
    return failure ? NextResponse.json({ message: failure }, { status: 409 }) : NextResponse.json({ success: true });
  } catch (error) {
    console.error("Team update failed", error);
    return NextResponse.json({ message: "Could not update the team." }, { status: 500 });
  }
}
