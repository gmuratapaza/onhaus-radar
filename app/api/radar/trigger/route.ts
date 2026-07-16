import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { requireRole } from "@/lib/auth/guards";

// Botão "Atualizar radar" da topbar chama esta rota (autenticada por sessão,
// diferente de app/api/cron/run-pipeline que usa segredo de cabeçalho).
// TODO: chamar lib/pipeline/runPipeline() assim que o motor de
// coleta/matching/score estiver implementado — ver plano, fase 8.
export async function POST() {
  const user = await getCurrentUser();
  try {
    requireRole(user, "gestor");
  } catch {
    return NextResponse.json({ error: "Você não tem permissão para atualizar o radar." }, { status: 403 });
  }

  return NextResponse.json(
    { error: "O pipeline do radar ainda não foi implementado nesta versão." },
    { status: 501 },
  );
}
