import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { radarRuns } from "@/lib/db/schema";
import type { SourceConnector } from "./types";
import { stableHash } from "./hash";

export type UpsertOutcome = "created" | "updated" | "skipped";

export type PipelineRunResult = {
  radarRunId: string;
  found: number;
  created: number;
  updated: number;
  errors: string[];
};

/** Runner compartilhado entre o coletor da On'Haus e os conectores externos:
 * busca → normaliza → valida → upsert (via callback, que decide created/
 * updated/skipped comparando o hash), com bookkeeping em radar_runs. Usado
 * tanto pelo botão "Atualizar radar" quanto pelo cron (mesma função, sem
 * lógica duplicada). */
export async function runConnectorPipeline<TRaw, TOutput extends Record<string, unknown>>(options: {
  connector: SourceConnector<TRaw, TOutput>;
  sourceId: string | null;
  runType: "scrape_onhaus" | "scrape_external";
  upsert: (listing: TOutput, hash: string) => Promise<UpsertOutcome>;
  limit?: number;
}): Promise<PipelineRunResult> {
  const { connector, sourceId, runType, upsert, limit } = options;

  const [run] = await db
    .insert(radarRuns)
    .values({ sourceId, runType, status: "running" })
    .returning({ id: radarRuns.id });

  let found = 0;
  let created = 0;
  let updated = 0;
  const errors: string[] = [];

  try {
    const rawItems = await connector.fetchListings({ limit });
    found = rawItems.length;

    for (const raw of rawItems) {
      try {
        const listing = await connector.normalizeListing(raw);
        const validation = connector.validateListing(listing);
        if (!validation.valid) {
          errors.push(`Registro inválido: ${validation.errors.join(", ")}`);
          continue;
        }
        const hash = stableHash(listing);
        const outcome = await upsert(listing, hash);
        if (outcome === "created") created += 1;
        if (outcome === "updated") updated += 1;
      } catch (err) {
        errors.push(err instanceof Error ? err.message : String(err));
      }
    }

    await db
      .update(radarRuns)
      .set({
        status: errors.length > 0 ? "partial" : "success",
        finishedAt: new Date(),
        listingsFound: found,
        listingsCreated: created,
        listingsUpdated: updated,
        errors,
      })
      .where(eq(radarRuns.id, run.id));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await db
      .update(radarRuns)
      .set({ status: "failed", finishedAt: new Date(), errors: [message] })
      .where(eq(radarRuns.id, run.id));
    return { radarRunId: run.id, found, created, updated, errors: [message] };
  }

  return { radarRunId: run.id, found, created, updated, errors };
}
