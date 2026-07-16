import "server-only";
import { db } from "@/lib/db/client";
import { scoreWeights } from "@/lib/db/schema";
import { buildScoringContext } from "./context";
import { SCORE_RULES } from "./rules";
import type { ScoreDetailItem } from "./types";

const NEGATIVE_RULE_KEYS = new Set(["many_advertisers", "broker_only_contact", "stale_listing", "low_confidence_match"]);

export async function computeOpportunityScore(listingId: string): Promise<{ score: number; details: ScoreDetailItem[] }> {
  const [ctx, weights] = await Promise.all([buildScoringContext(listingId), db.select().from(scoreWeights)]);
  const weightByKey = new Map(weights.map((w) => [w.key, w]));

  const details: ScoreDetailItem[] = SCORE_RULES.map((rule) => {
    const weightRow = weightByKey.get(rule.key);
    const { triggered, explanation } = rule.evaluate(ctx);
    const direction: ScoreDetailItem["direction"] =
      weightRow?.direction === "positive" || weightRow?.direction === "negative"
        ? weightRow.direction
        : NEGATIVE_RULE_KEYS.has(rule.key)
          ? "negative"
          : "positive";
    const weight = weightRow ? Number(weightRow.weight) : 0;
    const active = weightRow?.active ?? true;
    const fires = active && triggered;

    return {
      key: rule.key,
      label: weightRow?.label ?? explanation,
      direction,
      points: fires ? weight : 0,
      triggered: fires,
      explanation,
    };
  });

  const rawScore = details.reduce((sum, d) => sum + (d.direction === "positive" ? d.points : -d.points), 0);
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  return { score, details };
}

export function priorityFromScore(score: number): "imediata" | "hoje" | "acompanhar" | "baixa" {
  if (score >= 80) return "imediata";
  if (score >= 60) return "hoje";
  if (score >= 40) return "acompanhar";
  return "baixa";
}
