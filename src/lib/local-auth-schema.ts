import { cache } from "react";
import prismadb from "@/lib/prismadb";

let capability: { until: number; result: Promise<boolean> } | undefined;

export const hasLocalAuthSchema = cache(function hasLocalAuthSchema() {
  if (!capability || capability.until <= Date.now()) {
    const result = prismadb.$queryRaw<{ found: boolean }[]>`
      SELECT to_regclass('"AdminSession"') IS NOT NULL AND to_regclass('"AuthToken"') IS NOT NULL AS found
    `.then(([row]) => Boolean(row?.found)).catch((error) => { capability = undefined; throw error; });
    capability = { until: Date.now() + 30_000, result };
  }
  return capability.result;
});
