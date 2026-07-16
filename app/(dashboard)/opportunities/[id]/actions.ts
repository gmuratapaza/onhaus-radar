"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { activityLogs, opportunities } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/current-user";
import { requireRole } from "@/lib/auth/guards";
import { updateOpportunitySchema, type UpdateOpportunityInput } from "@/lib/validations/opportunities";

export async function updateOpportunity(opportunityId: string, input: UpdateOpportunityInput) {
  const user = requireRole(await getCurrentUser(), "captador");
  const parsed = updateOpportunitySchema.safeParse(input);
  if (!parsed.success) return { error: "Dados inválidos." };

  await db
    .update(opportunities)
    .set({
      status: parsed.data.status,
      assignedUserId: parsed.data.assignedUserId || null,
      nextActionAt: parsed.data.nextActionAt ? new Date(parsed.data.nextActionAt) : null,
      notes: parsed.data.notes || null,
      updatedAt: new Date(),
    })
    .where(eq(opportunities.id, opportunityId));

  await db.insert(activityLogs).values({
    userId: user.id,
    entityType: "opportunity",
    entityId: opportunityId,
    action: "status_change",
    metadata: { status: parsed.data.status },
  });

  revalidatePath(`/opportunities/${opportunityId}`);
  return { success: true };
}
