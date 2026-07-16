import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { opportunities } from "@/lib/db/schema";
import { computeOpportunityScore, priorityFromScore } from "./engine";

/** Cria/atualiza a oportunidade de um imóvel externo. Chamado após o
 * matching (lib/matching/run-matching.ts) — a ausência de match acima do
 * piso de correspondência é o próprio sinal que qualifica a oportunidade. */
export async function runScoringForListing(listingId: string) {
  const { score, details } = await computeOpportunityScore(listingId);
  const priority = priorityFromScore(score);

  const [existing] = await db
    .select({ id: opportunities.id })
    .from(opportunities)
    .where(eq(opportunities.externalListingId, listingId));

  if (existing) {
    await db
      .update(opportunities)
      .set({ score, scoreDetails: details, priority, updatedAt: new Date() })
      .where(eq(opportunities.id, existing.id));
    return existing.id;
  }

  const [row] = await db
    .insert(opportunities)
    .values({ externalListingId: listingId, score, scoreDetails: details, priority })
    .returning({ id: opportunities.id });
  return row.id;
}
