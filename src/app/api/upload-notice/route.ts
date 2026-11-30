import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { hasPublishingFields, noticeBaseSelect, publishingSelect } from "@/lib/notice-columns";
import prismadb from "@/lib/prismadb";
import { getWorkspaceContext } from "@/lib/workspaces";
import { noticeValues, parseNoticeForm } from "@/lib/notice-input";
import { PUBLIC_BOARD_TAG } from "@/lib/public-notices";

export async function POST(request: Request) {
  try {
    const workspace = await getWorkspaceContext();
    const admin = workspace?.admin;
    if (!workspace || !admin) return NextResponse.json({ success: false, message: "Sign in to publish notices." }, { status: 401 });

    const [form, publishing] = await Promise.all([request.formData(), hasPublishingFields()]);
    const submitted = form.get("workspaceTeamId");
    if (submitted !== null && submitted !== (workspace.selected?.id ?? "")) return NextResponse.json({ success: false, message: "The workspace changed. Reload this editor before saving." }, { status: 409 });
    const validation = parseNoticeForm(form, publishing);
    if (!validation.success) {
      return NextResponse.json({ success: false, message: validation.error.issues[0]?.message, errors: validation.error.issues }, { status: 400 });
    }

    if (!publishing && (validation.data.status === "SCHEDULED" || validation.data.pinned || validation.data.expiresAt || validation.data.eventAt)) {
      return NextResponse.json({ success: false, message: "The publishing database update is required for advanced controls." }, { status: 409 });
    }
    const newNotice = await prismadb.notice.create({ data: { ...noticeValues(validation.data, undefined, publishing), adminId: admin.id, ...(workspace.selected && { teamId: workspace.selected.id }) }, select: { ...noticeBaseSelect, ...publishingSelect(publishing) } });
    revalidateTag(PUBLIC_BOARD_TAG);
    return NextResponse.json({ success: true, message: "Notice saved.", newNotice });
  } catch (error) {
    console.error("Notice creation failed", error);
    return NextResponse.json({ success: false, message: "Could not save the notice." }, { status: 500 });
  }
}
