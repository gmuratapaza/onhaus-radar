import { NextResponse, type NextRequest } from "next/server";
import { runFullPipeline } from "@/lib/pipeline/run-pipeline";

export const maxDuration = 120;

// Disparado pelo Vercel Cron (ver vercel.json), que faz GET e injeta
// automaticamente "Authorization: Bearer $CRON_SECRET" quando a env var se
// chama exatamente CRON_SECRET — por isso o nome, em vez de um customizado.
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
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
