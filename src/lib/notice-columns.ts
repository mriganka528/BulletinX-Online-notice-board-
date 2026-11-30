import { cache } from "react";
import type { Notice } from "@prisma/client";
import prismadb from "@/lib/prismadb";

const additional = { pinned: true, publishAt: true, expiresAt: true, eventAt: true } as const;
const defaults = { pinned: false, publishAt: null, expiresAt: null, eventAt: null } as const;

type PublishingFields = Pick<Notice, keyof typeof additional>;

let capability: { until: number; result: Promise<boolean> } | undefined;

export const hasPublishingFields = cache(function hasPublishingFields() {
  if (!capability || capability.until <= Date.now()) {
    const result = prismadb.$queryRaw<{ found: boolean }[]>`
      SELECT COUNT(*) = 4 AS found
      FROM pg_attribute
      WHERE attrelid = to_regclass('"Notice"')
        AND attname IN ('pinned', 'publishAt', 'expiresAt', 'eventAt')
        AND NOT attisdropped
    `.then(([row]) => Boolean(row?.found)).catch((error) => {
      capability = undefined;
      throw error;
    });
    capability = { until: Date.now() + 30_000, result };
  }
  return capability.result;
});

export function publishingSelect(supported: boolean): Partial<typeof additional> {
  return supported ? additional : {};
}

export function withPublishingFields<T>(row: T): T & PublishingFields {
  return { ...defaults, ...row };
}

export const noticeBaseSelect = {
  id: true, title: true, content: true, status: true, category: true, priority: true,
  dateCreated: true, dateUpdated: true, noticeURL: true, adminId: true,
} as const;
