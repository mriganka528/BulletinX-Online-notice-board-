import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { hasPublishingFields, noticeBaseSelect, publishingSelect, withPublishingFields } from "@/lib/notice-columns";
import prismadb from "@/lib/prismadb";
import { getWorkspaceContext } from "@/lib/workspaces";
import { noticeValues, parseNoticeForm } from "@/lib/notice-input";
import { PUBLIC_BOARD_TAG } from "@/lib/public-notices";

export async function PATCH(request: Request) {
  try {
    const workspace = await getWorkspaceContext();
    const admin = workspace?.admin;
    if (!workspace || !admin) return NextResponse.json({ success: false, message: "Sign in to edit notices." }, { status: 401 });

    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ success: false, message: "Notice id is required." }, { status: 400 });
    const publishing = await hasPublishingFields();
    const select = { ...noticeBaseSelect, ...publishingSelect(publishing) };
    const row = await prismadb.notice.findUnique({ where: { id, ...workspace.noticeWhere }, select });
    if (!row) return NextResponse.json({ success: false, message: "Notice not found." }, { status: 404 });
    const existing = withPublishingFields(row);
    if (existing.adminId !== admin.id && !workspace.canManageAllNotices) return NextResponse.json({ success: false, message: "Only the author or team owner can edit this notice." }, { status: 403 });

    const form = await request.formData();
    // Existing integrations can update the original notice fields without clearing newer settings.
    const optional = {
      pinned: String(existing.pinned),
      publishAt: existing.publishAt?.toISOString(),
      expiresAt: existing.expiresAt?.toISOString(),
      eventAt: existing.eventAt?.toISOString(),
    };
    for (const [key, value] of Object.entries(optional)) {
      if (!form.has(key) && value) form.set(key, value);
    }
    const validation = parseNoticeForm(form, publishing);
    if (!validation.success) {
      return NextResponse.json({ success: false, message: validation.error.issues[0]?.message, errors: validation.error.issues }, { status: 400 });
    }

    if (!publishing && ((validation.data.status === "SCHEDULED" && existing.status !== "SCHEDULED") || validation.data.pinned || validation.data.expiresAt || validation.data.eventAt)) {
      return NextResponse.json({ success: false, message: "The publishing database update is required for advanced controls." }, { status: 409 });
    }
    const notice = await prismadb.notice.update({
      where: { id, ...workspace.noticeWhere, ...(!workspace.canManageAllNotices && { adminId: admin.id }) }, data: noticeValues(validation.data, existing, publishing), select,
    });
    revalidateTag(PUBLIC_BOARD_TAG);
    return NextResponse.json({ success: true, message: "Notice updated.", notice });
  } catch (error) {
    console.error("Notice update failed", error);
    return NextResponse.json({ success: false, message: "Could not update the notice." }, { status: 500 });
  }
}
