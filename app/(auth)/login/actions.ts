"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, generateSessionToken } from "@/lib/auth/session";
import { setSessionCookie } from "@/lib/auth/cookies";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

export async function loginAction(input: LoginInput, next?: string) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Dados inválidos." };
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, parsed.data.email.toLowerCase().trim()));

  // Mensagem genérica de propósito — não revela se o e-mail existe.
  if (!user || !user.active) {
    return { error: "E-mail ou senha inválidos." };
  }

  const validPassword = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!validPassword) {
    return { error: "E-mail ou senha inválidos." };
  }

  const token = generateSessionToken();
  const session = await createSession(token, user.id, parsed.data.remember);
  await setSessionCookie(token, session.expiresAt, parsed.data.remember);

  redirect(next && next.startsWith("/") ? next : "/dashboard");
}
