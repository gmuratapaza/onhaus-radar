import "server-only";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { radarRuns, sources } from "@/lib/db/schema";

const DEFAULT_PAGE_SIZE = 20;

export async function listRadarRuns(page = 1, pageSize = DEFAULT_PAGE_SIZE) {
  const [rows, totalRows] = await Promise.all([
    db
      .select({ run: radarRuns, source: { id: sources.id, name: sources.name } })
      .from(radarRuns)
      .leftJoin(sources, eq(radarRuns.sourceId, sources.id))
      .orderBy(desc(radarRuns.startedAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ value: count() }).from(radarRuns),
  ]);

  const total = totalRows[0]?.value ?? 0;
  return { rows, total, page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getRadarRunById(id: string) {
  const [row] = await db
    .select({ run: radarRuns, source: { id: sources.id, name: sources.name } })
    .from(radarRuns)
    .leftJoin(sources, eq(radarRuns.sourceId, sources.id))
    .where(eq(radarRuns.id, id));
  return row ?? null;
}
