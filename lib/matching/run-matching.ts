import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { externalListings, propertyMatches } from "@/lib/db/schema";
import { findCandidateOnhausProperties } from "./candidates";
import { computeMatch, type MatchDecision } from "./engine";

// Só persistimos pares a partir do piso de "possível correspondência" — a
// ausência de qualquer property_matches acima desse piso é o próprio sinal
// de que o imóvel externo é candidato a oportunidade (ver lib/scoring).
const PERSIST_THRESHOLD = 0.6;

export async function runMatchingForListing(listingId: string) {
  const [listing] = await db.select().from(externalListings).where(eq(externalListings.id, listingId));
  if (!listing) return { comparisonStatus: "dados_insuficientes" as const, bestDecision: null as MatchDecision | null };

  const candidates = await findCandidateOnhausProperties({
    city: listing.city,
    latitude: listing.latitude != null ? Number(listing.latitude) : null,
    longitude: listing.longitude != null ? Number(listing.longitude) : null,
  });

  let bestOverall = 0;
  let bestDecision: MatchDecision | null = null;

  for (const candidate of candidates) {
    const result = await computeMatch(listing, candidate);
    if (result.overallSimilarity < PERSIST_THRESHOLD) continue;

    const values = {
      externalListingId: listing.id,
      onhausPropertyId: candidate.id,
      imageSimilarity: result.imageSimilarity != null ? String(result.imageSimilarity) : null,
      textSimilarity: String(result.textSimilarity),
      attributeSimilarity: String(result.attributeSimilarity),
      geographicSimilarity: result.geographicSimilarity != null ? String(result.geographicSimilarity) : null,
      overallSimilarity: String(result.overallSimilarity),
      decision: result.decision,
    };

    await db
      .insert(propertyMatches)
      .values(values)
      .onConflictDoUpdate({
        target: [propertyMatches.externalListingId, propertyMatches.onhausPropertyId],
        set: {
          imageSimilarity: values.imageSimilarity,
          textSimilarity: values.textSimilarity,
          attributeSimilarity: values.attributeSimilarity,
          geographicSimilarity: values.geographicSimilarity,
          overallSimilarity: values.overallSimilarity,
          decision: values.decision,
        },
      });

    if (result.overallSimilarity > bestOverall) {
      bestOverall = result.overallSimilarity;
      bestDecision = result.decision;
    }
  }

  const comparisonStatus = deriveComparisonStatus(bestDecision, candidates.length);
  await db.update(externalListings).set({ comparisonStatus }).where(eq(externalListings.id, listing.id));

  return { comparisonStatus, bestDecision };
}

function deriveComparisonStatus(bestDecision: MatchDecision | null, candidateCount: number) {
  if (bestDecision === "mesmo_imovel" || bestDecision === "provavelmente_mesmo") return "ja_na_onhaus" as const;
  if (bestDecision === "possivel_correspondencia") return "provavel_duplicado" as const;
  if (bestDecision === "revisao_humana") return "revisao_necessaria" as const;
  if (candidateCount === 0) return "dados_insuficientes" as const;
  return "novo" as const;
}
