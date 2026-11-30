import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@prisma/client";
import prismadb from "@/lib/prismadb";
import { hasWorkspaceSchema } from "@/lib/workspaces";
import { categoryLabels, formatNoticeDate, type NoticeCategory } from "@/lib/notice-presentation";
import { hasPublishingFields, publishingSelect, withPublishingFields } from "@/lib/notice-columns";

export const PUBLIC_BOARD_TAG = "public-notices";
export const NOTICE_PAGE_SIZE = 9;

const basicListing = {
  id: true, title: true, content: true, category: true, priority: true,
  dateCreated: true, dateUpdated: true, noticeURL: true,
} satisfies Prisma.NoticeSelect;

export type BoardNotice = ReturnType<typeof withPublishingFields<Prisma.NoticeGetPayload<{ select: typeof basicListing }>>>;
function restoreDates(notice: BoardNotice): BoardNotice {
  return {
    ...notice,
    dateCreated: new Date(notice.dateCreated),
    dateUpdated: new Date(notice.dateUpdated),
    publishAt: notice.publishAt ? new Date(notice.publishAt) : null,
    expiresAt: notice.expiresAt ? new Date(notice.expiresAt) : null,
    eventAt: notice.eventAt ? new Date(notice.eventAt) : null,
  };
}

const listing = (scheduled: boolean) => ({ ...basicListing, ...publishingSelect(scheduled) });

export function publicNoticeWhere(now = new Date(), scheduled = true): Prisma.NoticeWhereInput {
  if (!scheduled) return { status: "ACTIVE" };
  return {
    AND: [
      { OR: [{ status: "ACTIVE" }, { status: "SCHEDULED", publishAt: { lte: now } }] },
      { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
    ],
  };
}

function boardOrder(scheduled: boolean, direction: "asc" | "desc" = "desc"): Prisma.NoticeOrderByWithRelationInput[] {
  return [
    ...(scheduled ? [{ pinned: "desc" as const }, { publishAt: { sort: direction, nulls: direction === "asc" ? "first" as const : "last" as const } }] : []),
    { dateCreated: direction }, { id: direction },
  ];
}
const cacheOptions = { revalidate: 30, tags: [PUBLIC_BOARD_TAG] };

const queryLatest = async (take: number, filter: Prisma.NoticeWhereInput = {}) => {
  const scheduled = await hasPublishingFields();
  const rows = await prismadb.notice.findMany({ where: { ...publicNoticeWhere(new Date(), scheduled), ...filter }, select: listing(scheduled), orderBy: boardOrder(scheduled), take });
  return rows.map(withPublishingFields);
};

const latestCached = unstable_cache(() => queryLatest(3), ["board-latest"], cacheOptions);
const displayCached = unstable_cache(() => queryLatest(15), ["board-display"], cacheOptions);
const recentCached = unstable_cache((kind: "priority" | "events") =>
  queryLatest(3, kind === "priority" ? { priority: "High" } : { category: "Events" }),
["board-recent-by-type"], cacheOptions);
export const getRecentNotices = async (kind: "priority" | "events") => (await recentCached(kind)).map(restoreDates);

export const getPublicTopicCounts = unstable_cache(async (team?: string) => {
  const scheduled = await hasPublishingFields();
  const groups = await prismadb.notice.groupBy({
    by: ["category"], where: { ...publicNoticeWhere(new Date(), scheduled), ...(team && { teamId: team }) }, _count: { _all: true },
  });
  return Object.fromEntries(groups.map((row) => [row.category, row._count._all])) as Partial<Record<NoticeCategory, number>>;
}, ["public-topic-counts"], cacheOptions);

export async function getQuickPublicNotices(query: string) {
  const scheduled = await hasPublishingFields();
  const rows = await prismadb.notice.findMany({
    where: { ...publicNoticeWhere(new Date(), scheduled), OR: [
      { title: { contains: query, mode: "insensitive" } },
      { content: { contains: query, mode: "insensitive" } },
    ] },
    select: { id: true, title: true, category: true, dateCreated: true, ...(scheduled && { publishAt: true as const }) },
    orderBy: boardOrder(scheduled), take: 6,
  });
  return rows.map((row) => ({
    id: row.id, title: row.title, category: row.category, detail: formatNoticeDate(row.publishAt ?? row.dateCreated),
  }));
}

export const getLatestNotices = async () => (await latestCached()).map(restoreDates);
export const getDisplayNotices = async () => (await displayCached()).map(restoreDates);

export const getPublicNotice = cache(async (id: string) => {
  const scheduled = await hasPublishingFields();
  const notice = await prismadb.notice.findFirst({ where: { id, ...publicNoticeWhere(new Date(), scheduled) }, select: listing(scheduled) });
  return notice ? withPublishingFields(notice) : null;
});

const feedCached = unstable_cache(async (take: number) => {
  const scheduled = await hasPublishingFields();
  const rows = await prismadb.notice.findMany({ where: publicNoticeWhere(new Date(), scheduled), select: listing(scheduled), orderBy: [{ dateUpdated: "desc" }, { id: "desc" }], take });
  return rows.map(withPublishingFields);
}, ["board-feed"], cacheOptions);
export const getFeedNotices = async (take: number) => (await feedCached(take)).map(restoreDates);

export type BoardFilters = {
  q: string;
  category: BoardNotice["category"][];
  priority: BoardNotice["priority"][];
  sort: "recent" | "earliest";
  from: string;
  to: string;
  page: number;
  view: "list" | "grid";
  team: string;
};

const day = /^\d{4}-\d{2}-\d{2}$/;
function dateParam(value: string) {
  if (!day.test(value)) return "";
  const date = new Date(value);
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(value) ? value : "";
}

export function readBoardFilters(params: Record<string, string | string[] | undefined>): BoardFilters {
  const get = (name: string) => typeof params[name] === "string" ? params[name] : "";
  return {
    q: get("q").trim().slice(0, 160),
    category: [...new Set(get("category").split(","))].filter((value): value is BoardNotice["category"] => Object.hasOwn(categoryLabels, value)),
    priority: [...new Set(get("priority").split(","))].filter((value): value is BoardNotice["priority"] => ["High", "Medium", "Low"].includes(value)),
    sort: get("sort") === "earliest" ? "earliest" : "recent",
    team: /^[a-f0-9-]{36}$/i.test(get("team")) ? get("team") : "",
    view: get("view") === "grid" ? "grid" : "list",
    from: dateParam(get("from")),
    to: dateParam(get("to")),
    page: Math.min(1000, Math.max(1, Number.parseInt(get("page"), 10) || 1)),
  };
}

export function boardHref(filters: Partial<BoardFilters> = {}) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.team) params.set("team", filters.team);
  if (filters.category?.length) params.set("category", filters.category.join(","));
  if (filters.priority?.length) params.set("priority", filters.priority.join(","));
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.sort === "earliest") params.set("sort", filters.sort);
  if (filters.view === "grid") params.set("view", filters.view);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return query ? "/notices?" + query : "/notices";
}

async function queryBoard(filters: BoardFilters) {
  const scheduled = await hasPublishingFields();
  const useTeam = filters.team && await hasWorkspaceSchema();
  const range = {
    ...(filters.from && { gte: new Date(filters.from) }),
    ...(filters.to && { lte: new Date(filters.to + "T23:59:59.999Z") }),
  };
  const where: Prisma.NoticeWhereInput = {
    AND: [publicNoticeWhere(new Date(), scheduled), ...((filters.from || filters.to) ? [scheduled ? { OR: [{ publishAt: range }, { publishAt: null, dateCreated: range }] } : { dateCreated: range }] : [])],
    ...(filters.team && (useTeam ? { teamId: filters.team } : { id: { in: [] } })),
    ...(filters.category.length && { category: { in: filters.category } }),
    ...(filters.priority.length && { priority: { in: filters.priority } }),
    ...(filters.q && { OR: [{ title: { contains: filters.q, mode: "insensitive" } }, { content: { contains: filters.q, mode: "insensitive" } }] }),
  };
  const direction = filters.sort === "earliest" ? "asc" : "desc";
  const getPage = (page: number) => prismadb.notice.findMany({
    where, select: listing(scheduled), orderBy: boardOrder(scheduled, direction),
    skip: (page - 1) * NOTICE_PAGE_SIZE, take: NOTICE_PAGE_SIZE,
  });

  const [initial, total] = await Promise.all([getPage(filters.page), prismadb.notice.count({ where })]);
  const pages = Math.max(1, Math.ceil(total / NOTICE_PAGE_SIZE));
  const page = Math.min(pages, filters.page);
  return { notices: (initial.length || !total ? initial : await getPage(page)).map(withPublishingFields), total, page, pages };
}

const cachedBoard = unstable_cache(queryBoard, ["board-results"], cacheOptions);

export async function getBoardPage(filters: BoardFilters) {
  // Keep arbitrary search terms and date combinations out of the shared cache.
  if (filters.team || filters.q || filters.from || filters.to || filters.page > 1) return queryBoard(filters);
  const result = await cachedBoard({ ...filters, view: "list" });
  return { ...result, notices: result.notices.map(restoreDates) };
}

export const getPublicTeam = cache(async (id: string) => {
  const [enabled, publishing] = await Promise.all([hasWorkspaceSchema(), hasPublishingFields()]);
  return enabled ? prismadb.team.findFirst({ where: { id, notices: { some: publicNoticeWhere(new Date(), publishing) } }, select: { name: true } }) : null;
});

export const getPublishedTeams = unstable_cache(async () => {
  if (!await hasWorkspaceSchema()) return [];
  const publishing = await hasPublishingFields();
  return prismadb.team.findMany({ where: { notices: { some: publicNoticeWhere(new Date(), publishing) } },
    select: { id: true, name: true }, orderBy: [{ name: "asc" }, { id: "asc" }], take: 40 });
}, ["published-teams"], cacheOptions);
