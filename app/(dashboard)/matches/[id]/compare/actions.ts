"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { activityLogs, propertyMatches } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/current-user";
import { requireRole } from "@/lib/auth/guards";
import { updateMatchDecisionSchema, type UpdateMatchDecisionInput } from "@/lib/validations/matches";

export async function updateMatchDecision(matchId: string, input: UpdateMatchDecisionInput) {
  const user = requireRole(await getCurrentUser(), "analista");
  const parsed = updateMatchDecisionSchema.safeParse(input);
  if (!parsed.success) return { error: "Decisão inválida." };

  await db
    .update(propertyMatches)
    .set({ decision: parsed.data.decision, reviewedBy: user.id, reviewedAt: new Date() })
    .where(eq(propertyMatches.id, matchId));

  await db.insert(activityLogs).values({
    userId: user.id,
    entityType: "property_match",
    entityId: matchId,
    action: "comparison_decision",
    metadata: { decision: parsed.data.decision },
  });

  revalidatePath(`/matches/${matchId}/compare`);
  revalidatePath("/matches");
  return { success: true };
}
