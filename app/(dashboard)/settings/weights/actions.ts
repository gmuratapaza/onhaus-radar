"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { activityLogs, scoreWeights } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/current-user";
import { requireRole } from "@/lib/auth/guards";
import { updateWeightSchema, type UpdateWeightInput } from "@/lib/validations/settings";

export async function updateScoreWeight(weightId: string, input: UpdateWeightInput) {
  const user = requireRole(await getCurrentUser(), "administrador");
  const parsed = updateWeightSchema.safeParse(input);
  if (!parsed.success) return { error: "Valor inválido." };

  await db
    .update(scoreWeights)
    .set({ weight: String(parsed.data.weight), active: parsed.data.active, updatedBy: user.id, updatedAt: new Date() })
    .where(eq(scoreWeights.id, weightId));

  await db.insert(activityLogs).values({
    userId: user.id,
    entityType: "score_weight",
    entityId: weightId,
    action: "update",
    metadata: parsed.data,
  });

  revalidatePath("/settings/weights");
  return { success: true };
}
