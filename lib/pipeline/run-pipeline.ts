import "server-only";
import { eq, notInArray } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { onhausProperties, sources } from "@/lib/db/schema";
import { runConnectorPipeline } from "@/lib/connectors/pipeline";
import { onhausScraperConnector } from "@/lib/connectors/onhaus-scraper";
import { buildMockConnector, MOCK_SOURCE_DEFINITIONS, ONHAUS_SOURCE_DEFINITION } from "@/lib/connectors/registry";
import { upsertOnhausProperty } from "./upsert-onhaus";
import { upsertExternalListing } from "./upsert-external";
import { runMatchingForListing } from "@/lib/matching/run-matching";
import { runScoringForListing } from "@/lib/scoring/run-scoring";

export type PipelineSummary = {
  source: string;
  found: number;
  created: number;
  updated: number;
  errors: string[];
};

async function getOrCreateSourceRow(definition: {
  key: string;
  name: string;
  domain: string;
  sourceType: string;
  integrationType: string;
}) {
  const [existing] = await db.select().from(sources).where(eq(sources.domain, definition.domain));
  if (existing) return existing;

  const [row] = await db
    .insert(sources)
    .values({
      name: definition.name,
      domain: definition.domain,
      sourceType: definition.sourceType,
      integrationType: definition.integrationType,
      active: true,
      frequency: "daily",
    })
    .returning();
  return row;
}

async function runOnhausStage(): Promise<PipelineSummary> {
  const sourceRow = await getOrCreateSourceRow(ONHAUS_SOURCE_DEFINITION);
  const touchedIds = new Set<string>();

  const result = await runConnectorPipeline({
    connector: onhausScraperConnector,
    sourceId: sourceRow.id,
    runType: "scrape_onhaus",
    upsert: async (listing, hash) => {
      const { id, outcome } = await upsertOnhausProperty(listing, hash);
      touchedIds.add(id);
      return outcome;
    },
  });

  // Marca como removidos os imóveis ativos que não apareceram nesta
  // varredura — só quando a varredura encontrou algo, para não zerar o
  // estoque inteiro em caso de falha transitória do scraper.
  if (touchedIds.size > 0) {
    await db
      .update(onhausProperties)
      .set({ status: "removed", updatedAt: new Date() })
      .where(notInArray(onhausProperties.id, [...touchedIds]));
  }

  await db
    .update(sources)
    .set({
      lastRunAt: new Date(),
      lastSuccessAt: result.errors.length === 0 ? new Date() : sourceRow.lastSuccessAt,
      lastError: result.errors[0] ?? null,
    })
    .where(eq(sources.id, sourceRow.id));

  return { source: sourceRow.name, found: result.found, created: result.created, updated: result.updated, errors: result.errors };
}

async function runMockExternalStage(): Promise<PipelineSummary[]> {
  const summaries: PipelineSummary[] = [];

  for (const definition of MOCK_SOURCE_DEFINITIONS) {
    const sourceRow = await getOrCreateSourceRow(definition);
    const connector = buildMockConnector(definition, sourceRow.id);
    const touchedListingIds: string[] = [];

    const result = await runConnectorPipeline({
      connector,
      sourceId: sourceRow.id,
      runType: "scrape_external",
      upsert: async (listing, hash) => {
        const { id, outcome } = await upsertExternalListing(listing, hash);
        if (outcome !== "skipped") touchedListingIds.push(id);
        return outcome;
      },
    });

    await db
      .update(sources)
      .set({
        lastRunAt: new Date(),
        lastSuccessAt: result.errors.length === 0 ? new Date() : sourceRow.lastSuccessAt,
        lastError: result.errors[0] ?? null,
      })
      .where(eq(sources.id, sourceRow.id));

    for (const listingId of touchedListingIds) {
      await runMatchingForListing(listingId);
      await runScoringForListing(listingId);
    }

    summaries.push({ source: sourceRow.name, found: result.found, created: result.created, updated: result.updated, errors: result.errors });
  }

  return summaries;
}

/** Orquestrador único chamado tanto pelo cron (Vercel) quanto pelo botão
 * "Atualizar radar" — mesma função, sem lógica duplicada entre os dois
 * gatilhos (ver app/api/cron/run-pipeline e app/api/radar/trigger). */
export async function runFullPipeline(): Promise<PipelineSummary[]> {
  const onhausSummary = await runOnhausStage();
  const externalSummaries = await runMockExternalStage();
  return [onhausSummary, ...externalSummaries];
}
