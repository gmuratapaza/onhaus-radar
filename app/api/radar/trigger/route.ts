import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { requireRole } from "@/lib/auth/guards";
import { runFullPipeline } from "@/lib/pipeline/run-pipeline";

export const maxDuration = 120;

// Botão "Atualizar radar" da topbar chama esta rota (autenticada por sessão,
// diferente de app/api/cron/run-pipeline que usa segredo de cabeçalho) — mas
// ambas chamam a mesma função runFullPipeline, sem lógica duplicada.
export async function POST() {
  const user = await getCurrentUser();
  try {
    requireRole(user, "gestor");
  } catch {
    return NextResponse.json({ error: "Você não tem permissão para atualizar o radar." }, { status: 403 });
  }

  try {
    const summaries = await runFullPipeline();
    return NextResponse.json({ summaries });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Falha ao executar o pipeline do radar." },
      { status: 500 },
    );
  }
}
