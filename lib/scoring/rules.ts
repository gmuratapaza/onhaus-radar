import type { ScoringContext } from "./context";

export type ScoreRule = {
  key: string;
  evaluate: (ctx: ScoringContext) => { triggered: boolean; explanation: string };
};

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const NINETY_DAYS_MS = 90 * ONE_DAY_MS;

// As 11 regras do exemplo do briefing — chaves usadas para casar com
// lib/db/schema/settings.ts#scoreWeights (seed inicial em scripts/seed.ts).
export const SCORE_RULES: ScoreRule[] = [
  {
    key: "no_onhaus_match",
    evaluate: (ctx) => ({
      triggered: !ctx.hasOnhausMatch,
      explanation: "Não está no estoque On'Haus",
    }),
  },
  {
    key: "fresh_listing",
    evaluate: (ctx) => ({
      triggered: Date.now() - new Date(ctx.listing.firstSeenAt).getTime() <= ONE_DAY_MS,
      explanation: "Publicado nas últimas 24 horas",
    }),
  },
  {
    key: "priority_neighborhood",
    evaluate: (ctx) => ({ triggered: ctx.isPriorityNeighborhood, explanation: "Bairro prioritário" }),
  },
  {
    key: "single_advertiser",
    evaluate: (ctx) => ({ triggered: ctx.sourceCount <= 1, explanation: "Apenas um anunciante encontrado" }),
  },
  {
    key: "direct_contact_found",
    evaluate: (ctx) => ({ triggered: ctx.hasDirectContact, explanation: "Contato público direto encontrado" }),
  },
  {
    key: "location_identified",
    evaluate: (ctx) => ({
      triggered: ctx.listing.latitude != null && ctx.listing.longitude != null,
      explanation: "Localização identificada",
    }),
  },
  {
    key: "strategic_ticket",
    evaluate: (ctx) => ({ triggered: ctx.isStrategicTicket, explanation: "Imóvel de ticket estratégico" }),
  },
  {
    key: "many_advertisers",
    evaluate: (ctx) => ({ triggered: ctx.sourceCount >= 4, explanation: "Já anunciado por muitas imobiliárias" }),
  },
  {
    key: "broker_only_contact",
    evaluate: (ctx) => ({ triggered: ctx.contactIsBrokerOnly, explanation: "Contato pertence apenas a corretora" }),
  },
  {
    key: "stale_listing",
    evaluate: (ctx) => ({
      triggered: Date.now() - new Date(ctx.listing.firstSeenAt).getTime() >= NINETY_DAYS_MS,
      explanation: "Anúncio antigo",
    }),
  },
  {
    key: "low_confidence_match",
    evaluate: (ctx) => ({
      triggered: ctx.bestMatchConfidence != null && ctx.bestMatchConfidence < 0.6,
      explanation: "Baixa confiança na identificação",
    }),
  },
];
