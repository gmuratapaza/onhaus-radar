import type { InferSelectModel } from "drizzle-orm";
import type { externalListings, onhausProperties } from "@/lib/db/schema";
import { combinedTextSimilarity } from "./text-similarity";
import { attributeSimilarity } from "./attribute-similarity";
import { geoSimilarity } from "./geo-similarity";
import { imageSimilarity, simulatedImageSimilarityProvider } from "./image-similarity";

type OnhausProperty = InferSelectModel<typeof onhausProperties>;
type ExternalListing = InferSelectModel<typeof externalListings>;

export type MatchDecision =
  | "mesmo_imovel"
  | "provavelmente_mesmo"
  | "possivel_correspondencia"
  | "diferentes"
  | "revisao_humana";

export type MatchComputation = {
  imageSimilarity: number | null;
  textSimilarity: number;
  attributeSimilarity: number;
  geographicSimilarity: number | null;
  overallSimilarity: number;
  decision: MatchDecision;
};

type ComparableSide = Pick<
  ExternalListing | OnhausProperty,
  | "title"
  | "description"
  | "propertyType"
  | "purpose"
  | "price"
  | "totalArea"
  | "bedrooms"
  | "suites"
  | "bathrooms"
  | "parkingSpaces"
  | "latitude"
  | "longitude"
  | "mainImage"
>;

// Pesos e thresholds fixos em código em v1 (documentado em
// docs/scoring-model.md) — candidato natural para app_settings no futuro,
// junto com os pesos do score de oportunidade (esses sim já editáveis).
const WEIGHTS = { text: 0.3, attribute: 0.35, geo: 0.2, image: 0.15 };

const THRESHOLDS = {
  mesmoImovel: 0.92,
  provavelmenteMesmo: 0.8,
  possivelCorrespondencia: 0.6,
};

function numOrNull(value: unknown): number | null {
  if (value == null) return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

export async function computeMatch(external: ComparableSide, onhaus: ComparableSide): Promise<MatchComputation> {
  const text = combinedTextSimilarity(
    { title: external.title, description: external.description },
    { title: onhaus.title, description: onhaus.description },
  );

  const attributes = attributeSimilarity(
    {
      propertyType: external.propertyType,
      purpose: external.purpose,
      price: numOrNull(external.price),
      totalArea: numOrNull(external.totalArea),
      bedrooms: external.bedrooms,
      suites: external.suites,
      bathrooms: external.bathrooms,
      parkingSpaces: external.parkingSpaces,
    },
    {
      propertyType: onhaus.propertyType,
      purpose: onhaus.purpose,
      price: numOrNull(onhaus.price),
      totalArea: numOrNull(onhaus.totalArea),
      bedrooms: onhaus.bedrooms,
      suites: onhaus.suites,
      bathrooms: onhaus.bathrooms,
      parkingSpaces: onhaus.parkingSpaces,
    },
  );

  const geo = geoSimilarity(
    { latitude: numOrNull(external.latitude), longitude: numOrNull(external.longitude) },
    { latitude: numOrNull(onhaus.latitude), longitude: numOrNull(onhaus.longitude) },
  );

  const image = await imageSimilarity(
    simulatedImageSimilarityProvider,
    [external.mainImage].filter((v): v is string => Boolean(v)),
    [onhaus.mainImage].filter((v): v is string => Boolean(v)),
  );

  if (attributes.hardMismatch) {
    return {
      imageSimilarity: image,
      textSimilarity: text,
      attributeSimilarity: attributes.score,
      geographicSimilarity: geo,
      overallSimilarity: Math.min(text * 0.1, 0.15),
      decision: "diferentes",
    };
  }

  const parts = [
    { weight: WEIGHTS.text, value: text as number | null },
    { weight: WEIGHTS.attribute, value: attributes.score as number | null },
    { weight: WEIGHTS.geo, value: geo },
    { weight: WEIGHTS.image, value: image },
  ].filter((p): p is { weight: number; value: number } => p.value != null);

  const totalWeight = parts.reduce((sum, p) => sum + p.weight, 0);
  const overall = totalWeight > 0 ? parts.reduce((sum, p) => sum + p.weight * p.value, 0) / totalWeight : 0;
  const missingSignals = [geo, image].filter((v) => v == null).length;

  let decision: MatchDecision;
  if (overall >= THRESHOLDS.mesmoImovel) decision = missingSignals >= 2 ? "revisao_humana" : "mesmo_imovel";
  else if (overall >= THRESHOLDS.provavelmenteMesmo) decision = "provavelmente_mesmo";
  else if (overall >= THRESHOLDS.possivelCorrespondencia) decision = "possivel_correspondencia";
  else decision = "diferentes";

  return {
    imageSimilarity: image,
    textSimilarity: text,
    attributeSimilarity: attributes.score,
    geographicSimilarity: geo,
    overallSimilarity: overall,
    decision,
  };
}
