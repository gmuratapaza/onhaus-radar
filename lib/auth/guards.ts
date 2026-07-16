import { ROLE_RANK, type UserRole } from "@/lib/db/schema";
import type { SessionUser } from "./session";

export function isAtLeast(user: Pick<SessionUser, "role">, minRole: UserRole): boolean {
  return ROLE_RANK[user.role] >= ROLE_RANK[minRole];
}

export class UnauthorizedError extends Error {
  constructor(message = "Sessão não encontrada. Faça login novamente.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor(message = "Você não tem permissão para esta ação.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/** Guarda de defesa em profundidade para Server Actions/Route Handlers. A
 * fronteira real de autorização é o próprio código de acesso a dados — toda
 * consulta sensível (ex.: telefone/e-mail de contatos) já filtra por papel
 * na query, não depende só desta checagem de UI. */
export function requireRole(user: SessionUser | null, minRole: UserRole): SessionUser {
  if (!user) throw new UnauthorizedError();
  if (!user.active) throw new ForbiddenError("Usuário desativado.");
  if (!isAtLeast(user, minRole)) throw new ForbiddenError();
  return user;
}
