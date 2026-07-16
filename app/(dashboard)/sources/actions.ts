"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { activityLogs, sources } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/current-user";
import { requireRole } from "@/lib/auth/guards";
import { sourceSchema, type SourceInput } from "@/lib/validations/sources";

export async function createSource(input: SourceInput) {
  const user = requireRole(await getCurrentUser(), "gestor");
  const parsed = sourceSchema.safeParse(input);
  if (!parsed.success) return { error: "Dados inválidos." };

  const [row] = await db.insert(sources).values(parsed.data).returning({ id: sources.id });
  await db.insert(activityLogs).values({ userId: user.id, entityType: "source", entityId: row.id, action: "create" });
  revalidatePath("/sources");
  return { success: true };
}

export async function updateSource(sourceId: string, input: SourceInput) {
  const user = requireRole(await getCurrentUser(), "gestor");
  const parsed = sourceSchema.safeParse(input);
  if (!parsed.success) return { error: "Dados inválidos." };

  await db.update(sources).set(parsed.data).where(eq(sources.id, sourceId));
  await db.insert(activityLogs).values({ userId: user.id, entityType: "source", entityId: sourceId, action: "update" });
  revalidatePath("/sources");
  return { success: true };
}
