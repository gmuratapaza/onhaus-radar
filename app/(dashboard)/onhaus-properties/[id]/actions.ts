"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { activityLogs, onhausProperties } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/current-user";
import { requireRole } from "@/lib/auth/guards";

export async function markOnhausPropertyForReview(propertyId: string) {
  const user = requireRole(await getCurrentUser(), "analista");
  await db.insert(activityLogs).values({
    userId: user.id,
    entityType: "onhaus_property",
    entityId: propertyId,
    action: "marked_for_review",
  });
  revalidatePath(`/onhaus-properties/${propertyId}`);
}

export async function refreshOnhausPropertyManually(propertyId: string) {
  const user = requireRole(await getCurrentUser(), "analista");
  await db.update(onhausProperties).set({ lastCheckedAt: new Date() }).where(eq(onhausProperties.id, propertyId));
  await db.insert(activityLogs).values({
    userId: user.id,
    entityType: "onhaus_property",
    entityId: propertyId,
    action: "manual_refresh_requested",
    metadata: {
      note: "Recoleta automática do conector ainda não implementada — apenas o carimbo de verificação foi atualizado.",
    },
  });
  revalidatePath(`/onhaus-properties/${propertyId}`);
}
