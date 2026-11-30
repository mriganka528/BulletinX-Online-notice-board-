import { cache } from "react";
import { cookies } from "next/headers";
import type { Prisma } from "@prisma/client";
import { getCurrentAdmin } from "@/lib/auth";
import prisma from "@/lib/prismadb";

export const WORKSPACE_COOKIE = "bulletinx_workspace";
export const GENERAL_WORKSPACE = "General board";
let capability: { until: number; result: Promise<boolean> } | undefined;

export const hasWorkspaceSchema = cache(function hasWorkspaceSchema() {
  if (!capability || capability.until <= Date.now()) {
    const result = prisma.$queryRaw<{ ready: boolean }[]>`
      SELECT to_regclass('"Team"') IS NOT NULL AND to_regclass('"TeamMember"') IS NOT NULL
        AND to_regclass('"SavedNotice"') IS NOT NULL AS ready
    `.then(([row]) => Boolean(row?.ready)).catch((error) => {
      capability = undefined;
      throw error;
    });
    capability = { until: Date.now() + 15_000, result };
  }
  return capability.result;
});

export const getWorkspaceContext = cache(async function getWorkspaceContext() {
  const admin = await getCurrentAdmin();
  if (!admin) return null;
  const [enabled, jar] = await Promise.all([hasWorkspaceSchema(), cookies()]);
  const teams = enabled ? await prisma.team.findMany({
    where: { OR: [{ ownerId: admin.id }, { members: { some: { adminId: admin.id } } }] },
    select: { id: true, name: true, ownerId: true },
    orderBy: [{ name: "asc" }, { id: "asc" }],
  }) : [];
  const selected = teams.find(({ id }) => id === jar.get(WORKSPACE_COOKIE)?.value) ?? null;
  const noticeWhere: Pick<Prisma.NoticeWhereInput, "teamId" | "team"> = selected ? {
    teamId: selected.id,
    team: { OR: [{ ownerId: admin.id }, { members: { some: { adminId: admin.id } } }] },
  } : enabled ? { teamId: null } : {};
  return {
    admin, enabled, teams, selected, noticeWhere, name: selected?.name ?? GENERAL_WORKSPACE,
    canManageAllNotices: selected?.ownerId === admin.id,
  };
});

export function workspaceResponseCookie(teamId: string) {
  return {
    name: WORKSPACE_COOKIE, value: teamId, path: "/", httpOnly: true, sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production", maxAge: teamId ? 31_536_000 : 0,
  };
}
