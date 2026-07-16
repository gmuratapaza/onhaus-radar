"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { activityLogs, users } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/current-user";
import { requireRole } from "@/lib/auth/guards";
import { hashPassword } from "@/lib/auth/password";
import { invalidateAllSessionsForUser } from "@/lib/auth/session";
import { createUserSchema, updateUserSchema, type CreateUserInput, type UpdateUserInput } from "@/lib/validations/team";

export async function createUser(input: CreateUserInput) {
  const admin = requireRole(await getCurrentUser(), "administrador");
  const parsed = createUserSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };

  const email = parsed.data.email.toLowerCase().trim();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (existing.length > 0) return { error: "Já existe um usuário com este e-mail." };

  const passwordHash = await hashPassword(parsed.data.password);
  const [row] = await db
    .insert(users)
    .values({ name: parsed.data.name, email, passwordHash, role: parsed.data.role })
    .returning({ id: users.id });

  await db.insert(activityLogs).values({ userId: admin.id, entityType: "user", entityId: row.id, action: "create" });
  revalidatePath("/team");
  return { success: true };
}

export async function updateUser(userId: string, input: UpdateUserInput) {
  const admin = requireRole(await getCurrentUser(), "administrador");
  const parsed = updateUserSchema.safeParse(input);
  if (!parsed.success) return { error: "Dados inválidos." };

  await db
    .update(users)
    .set({ role: parsed.data.role, active: parsed.data.active, updatedAt: new Date() })
    .where(eq(users.id, userId));

  if (!parsed.data.active) await invalidateAllSessionsForUser(userId);

  await db.insert(activityLogs).values({ userId: admin.id, entityType: "user", entityId: userId, action: "update" });
  revalidatePath("/team");
  return { success: true };
}
