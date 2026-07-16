import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { radarRuns, sources } from "@/lib/db/schema";

export async function listSources() {
  const rows = await db.select().from(sources).orderBy(sources.name);

  const stats = await db
    .select({
      sourceId: radarRuns.sourceId,
      totalFound: sql<number>`coalesce(sum(${radarRuns.listingsFound}), 0)`.mapWith(Number),
      errorRuns: sql<number>`count(*) filter (where ${radarRuns.status} = 'failed')`.mapWith(Number),
      avgSeconds: sql<number>`coalesce(avg(extract(epoch from (${radarRuns.finishedAt} - ${radarRuns.startedAt}))), 0)`.mapWith(
        Number,
      ),
    })
    .from(radarRuns)
    .groupBy(radarRuns.sourceId);

  const statsBySource = new Map(stats.map((s) => [s.sourceId, s]));
  return rows.map((source) => ({
    source,
    stats: statsBySource.get(source.id) ?? { totalFound: 0, errorRuns: 0, avgSeconds: 0 },
  }));
}

export async function getSourceById(id: string) {
  const [row] = await db.select().from(sources).where(eq(sources.id, id));
  return row ?? null;
}
