import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { sessions, users, type UserRole } from "@/lib/db/schema";

// Sessão própria (sem provedor externo), inspirada no padrão da Lucia auth:
// o cookie guarda um token opaco aleatório; só o hash SHA-256 dele fica no
// banco. Assim, um dump da tabela `sessions` não permite forjar sessões.
export const SESSION_COOKIE_NAME = "onhaus_radar_session";

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30; // 30 dias ("manter conectado")
const SESSION_SHORT_DURATION_MS = 1000 * 60 * 60 * 12; // 12h (sem "manter conectado")
const SESSION_RENEW_THRESHOLD_MS = 1000 * 60 * 60 * 24 * 15; // renova na metade da validade

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
};

function bufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hashToken(token: string): Promise<string> {
  const data = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return bufferToHex(digest);
}

/** Web Crypto (crypto.getRandomValues/subtle) — funciona em Node e em Edge runtime (middleware). */
export function generateSessionToken(): string {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  return bufferToHex(bytes.buffer);
}

export async function createSession(token: string, userId: string, remember: boolean) {
  const id = await hashToken(token);
  const durationMs = remember ? SESSION_DURATION_MS : SESSION_SHORT_DURATION_MS;
  const expiresAt = new Date(Date.now() + durationMs);
  await db.insert(sessions).values({ id, userId, expiresAt });
  return { id, userId, expiresAt };
}

type SessionValidationResult =
  | { session: { id: string; expiresAt: Date }; user: SessionUser }
  | { session: null; user: null };

export async function validateSessionToken(token: string): Promise<SessionValidationResult> {
  const id = await hashToken(token);
  const rows = await db
    .select({
      sessionId: sessions.id,
      expiresAt: sessions.expiresAt,
      userId: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      active: users.active,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, id));

  const row = rows[0];
  if (!row) return { session: null, user: null };

  if (Date.now() >= row.expiresAt.getTime()) {
    await db.delete(sessions).where(eq(sessions.id, id));
    return { session: null, user: null };
  }

  if (!row.active) {
    // Usuário desativado pelo admin: sessão existente para de valer na hora.
    return { session: null, user: null };
  }

  let expiresAt = row.expiresAt;
  if (Date.now() >= expiresAt.getTime() - SESSION_RENEW_THRESHOLD_MS) {
    expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    await db.update(sessions).set({ expiresAt }).where(eq(sessions.id, id));
  }

  return {
    session: { id: row.sessionId, expiresAt },
    user: {
      id: row.userId,
      name: row.name,
      email: row.email,
      role: row.role as UserRole,
      active: row.active,
    },
  };
}

export async function invalidateSession(sessionId: string) {
  await db.delete(sessions).where(eq(sessions.id, sessionId));
}

export async function invalidateAllSessionsForUser(userId: string) {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}
