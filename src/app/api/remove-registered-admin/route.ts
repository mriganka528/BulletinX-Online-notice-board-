import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { PUBLIC_BOARD_TAG } from "@/lib/public-notices";
import { hasWorkspaceSchema } from "@/lib/workspaces";
import { getCurrentAdmin } from "@/lib/adminAuth";

export async function DELETE(request: Request) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) return NextResponse.json({ success: false, message: "Authentication required." }, { status: 401 });
    const body = await request.json().catch(() => null);
    if (body?.id !== admin.id) {
      return NextResponse.json({ success: false, message: "You can only remove your own admin account." }, { status: 403 });
    }

    if (await hasWorkspaceSchema()) {
      const [owned, authored] = await Promise.all([
        prismadb.team.count({ where: { ownerId: admin.id } }),
        prismadb.notice.count({ where: { adminId: admin.id, teamId: { not: null } } }),
      ]);
      if (owned || authored) return NextResponse.json({ message: "Transfer team ownership and resolve team notices before deleting your account." }, { status: 409 });
    }
    await prismadb.admin.delete({ where: { id: admin.id }, select: { id: true } });
    revalidateTag(PUBLIC_BOARD_TAG);
    return NextResponse.json({ success: true, message: "Admin account removed." });
  } catch (error) {
    console.error("Admin account removal failed", error);
    return NextResponse.json({ success: false, message: "Could not remove your admin account." }, { status: 500 });
  }
}
