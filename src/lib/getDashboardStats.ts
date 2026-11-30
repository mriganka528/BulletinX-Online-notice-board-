import dayjs from "dayjs";
import { Category, Status } from "@prisma/client";
import prismadb from "@/lib/prismadb";

const percentage = (current: number, previous: number) =>
  previous > 0 ? Math.round(((current - previous) / previous) * 100) : current > 0 ? 100 : 0;

export default async function getDashboardStats() {
  const now = dayjs();
  const currentMonthStart = now.startOf("month").toDate();
  const nextMonthStart = now.add(1, "month").startOf("month").toDate();
  const previousMonthStart = now.subtract(1, "month").startOf("month").toDate();
  const currentWeekStart = now.startOf("week").toDate();
  const nextWeekStart = now.add(1, "week").startOf("week").toDate();
  const previousWeekStart = now.subtract(1, "week").startOf("week").toDate();

  const [total, statusGroups, categoryGroups, subscribers, currentMonth, previousMonth, currentWeek, previousWeek] = await Promise.all([
    prismadb.notice.count(),
    prismadb.notice.groupBy({ by: ["status"], _count: { _all: true } }),
    prismadb.notice.groupBy({ by: ["category"], where: { status: Status.ACTIVE }, _count: { _all: true } }),
    prismadb.subscriber.count(),
    prismadb.notice.count({ where: { dateCreated: { gte: currentMonthStart, lt: nextMonthStart } } }),
    prismadb.notice.count({ where: { dateCreated: { gte: previousMonthStart, lt: currentMonthStart } } }),
    prismadb.notice.count({ where: { dateCreated: { gte: currentWeekStart, lt: nextWeekStart } } }),
    prismadb.notice.count({ where: { dateCreated: { gte: previousWeekStart, lt: currentWeekStart } } }),
  ]);

  const statusCounts = new Map(statusGroups.map(({ status, _count }) => [status, _count._all]));
  const categoryCounts = new Map(categoryGroups.map(({ category, _count }) => [category, _count._all]));

  return {
    totalNotice: total,
    totalActiveNotice: statusCounts.get(Status.ACTIVE) ?? 0,
    totalScheduledNotice: statusCounts.get(Status.SCHEDULED) ?? 0,
    subscribedUser: subscribers,
    totalCategories: Object.keys(Category).length,
    noticeUploadGrowth: percentage(currentMonth, previousMonth),
    weeklyNoticeUploadGrowth: Math.abs(percentage(currentWeek, previousWeek)),
    categoryCounts,
  };
}
