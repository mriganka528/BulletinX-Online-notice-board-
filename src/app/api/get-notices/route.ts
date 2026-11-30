import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { Category, Prisma, Priority, Status } from "@prisma/client";
import { getWorkspaceContext } from "@/lib/workspaces";

const enumValues = <T extends string>(value: string | null, values: readonly T[]) => {
  if (!value) return undefined;
  const selected = value.split(",").filter((item): item is T => values.includes(item as T));
  return selected.length ? selected : undefined;
};

export async function GET(req: Request) {
  try {
    const workspace = await getWorkspaceContext();
    if (!workspace) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const params = new URL(req.url).searchParams;
    const page = Math.max(1, Math.min(10000, Number.parseInt(params.get("page") ?? "1", 10) || 1));
    const pageSize = Math.max(1, Math.min(100, Number.parseInt(params.get("pageSize") ?? "50", 10) || 50));
    const search = params.get("search")?.trim().slice(0, 200);
    const statuses = enumValues(params.get("status"), Object.values(Status));
    const categories = enumValues(params.get("category"), Object.values(Category));
    const priorities = enumValues(params.get("priority"), Object.values(Priority));
    const adminIds = params.get("adminId")?.split(",").filter((id) => /^[a-zA-Z0-9_-]{1,100}$/.test(id));
    const from = params.get("from");
    const to = params.get("to");
    const fromDate = from ? new Date(from) : undefined;
    const toDate = to ? new Date(to) : undefined;

    const where: Prisma.NoticeWhereInput = {
      ...workspace.noticeWhere,
      ...(statuses && { status: { in: statuses } }),
      ...(categories && { category: { in: categories } }),
      ...(priorities && { priority: { in: priorities } }),
      ...(adminIds?.length && { adminId: { in: adminIds } }),
      ...(search && { OR: [{ title: { contains: search, mode: "insensitive" } }, { content: { contains: search, mode: "insensitive" } }] }),
      ...((fromDate && !Number.isNaN(fromDate.valueOf())) || (toDate && !Number.isNaN(toDate.valueOf()))
        ? { dateCreated: { ...(fromDate && !Number.isNaN(fromDate.valueOf()) && { gte: fromDate }), ...(toDate && !Number.isNaN(toDate.valueOf()) && { lte: toDate }) } }
        : {}),
    };

    const [notices, total] = await prismadb.$transaction([
      prismadb.notice.findMany({
        where,
        orderBy: [{ dateCreated: "desc" }, { id: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true, title: true, content: true, status: true, category: true,
          dateCreated: true, dateUpdated: true, noticeURL: true, priority: true, adminId: true,
          admin: { select: { id: true, firstName: true, middleName: true, lastName: true } },
        },
      }),
      prismadb.notice.count({ where }),
    ]);

    return NextResponse.json({ success: true, notices, pagination: {
      page, pageSize, total, totalPages: Math.ceil(total / pageSize),
    } });
  } catch (error) {

    console.error(error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
