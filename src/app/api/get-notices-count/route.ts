import { NextResponse } from "next/server";
import { startOfWeek, endOfWeek, subWeeks } from "date-fns"
import prismadb from "@/lib/prismadb";
import { getWorkspaceContext } from "@/lib/workspaces";

export async function GET(req: Request) {
  try {
    //  Authenticate the user
    const workspace = await getWorkspaceContext();
    if (!workspace) {
      return NextResponse.json(
        { success: false, message: "Authentication error" },
        { status: 401 }
      );
    }

    const url = new URL(req.url)
    const weekParam = url.searchParams.get("week") || "current"

    let startDate: Date, endDate: Date
    const today = new Date()
    if (weekParam == "current") {
      startDate = startOfWeek(today)
      endDate = endOfWeek(today)
    } else if (weekParam === "last") {
      startDate = startOfWeek(subWeeks(today, 1))
      endDate = endOfWeek(subWeeks(today, 1))
    } else if (weekParam === "last-last") {
      startDate = startOfWeek(subWeeks(today, 2))
      endDate = endOfWeek(subWeeks(today, 2))
    } else {
      return NextResponse.json({ success: false, message: "Invalid week" }, { status: 400 });
    }

    const grouped = await prismadb.notice.groupBy({
      by: ["dateCreated"],
      where: { ...workspace.noticeWhere, dateCreated: { gte: startDate, lte: endDate } },
      _count: { _all: true },
    });
    const counts = new Map<number, number>();
    for (const row of grouped) {
      const day = new Date(row.dateCreated).getDay();
      counts.set(day, (counts.get(day) ?? 0) + row._count._all);
    }
    const dayData = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((name, index) => ({ name, notices: counts.get(index) ?? 0 }));

    return NextResponse.json(dayData);
  } catch (error) {
    
    console.error(error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
