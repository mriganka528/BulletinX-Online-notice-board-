import { revalidateTag } from 'next/cache';
import { PUBLIC_BOARD_TAG } from '@/lib/public-notices';
import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { getWorkspaceContext } from "@/lib/workspaces";

export async function DELETE(req: Request) {
  try {
    const workspace = await getWorkspaceContext();
    const admin = workspace?.admin;
    if (!workspace || !admin) {
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const noticeId = typeof body?.notice_id === "string" ? body.notice_id.trim() : "";
    if (!noticeId || noticeId.length > 100) {
      return NextResponse.json({ success: false, message: "A valid notice id is required" }, { status: 400 });
    }

    const notice = await prismadb.notice.findUnique({ where: { id: noticeId, ...workspace.noticeWhere }, select: { id: true, adminId: true } });
    if (!notice) {
      return NextResponse.json({ success: false, message: "Notice not found" }, { status: 404 });
    }
    if (notice.adminId !== admin.id && !workspace.canManageAllNotices) {
      return NextResponse.json({ success: false, message: "You are not authorized to perform this action" }, { status: 403 });
    }

    await prismadb.notice.delete({ where: { id: noticeId, ...workspace.noticeWhere, ...(!workspace.canManageAllNotices && { adminId: admin.id }) }, select: { id: true } });
    revalidateTag(PUBLIC_BOARD_TAG);
    return NextResponse.json({ success: true, message: "Notice deleted successfully" });
  } catch (error) {
    console.error("Error deleting notice", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
