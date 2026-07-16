import type { Metadata } from "next";
import Link from "next/link";
import { Radar } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { listRadarRuns } from "@/lib/queries/radar-runs";
import { RADAR_RUN_STATUS_LABELS, RADAR_RUN_TYPE_LABELS } from "@/lib/labels";
import { radarRunStatusTone } from "@/lib/status-tones";

export const metadata: Metadata = { title: "Radar — On'Haus Radar" };

function toNumber(value?: string) {
  const n = Number(value);
  return value && Number.isFinite(n) ? n : undefined;
}

export default async function RadarRunsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = toNumber(params.page) ?? 1;
  const { rows, total, pageCount } = await listRadarRuns(page);

  const buildHref = (targetPage: number) => `/radar-runs?page=${targetPage}`;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-2xl">Radar</h1>
        <p className="text-sm text-muted-foreground">Histórico de execuções do pipeline de coleta, comparação e score.</p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Radar}
          title="Nenhuma execução registrada"
          description="Use o botão 'Atualizar radar' no topo da tela ou aguarde a próxima execução agendada."
        />
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <ul className="divide-y divide-border">
            {rows.map(({ run, source }) => (
              <li key={run.id} className="p-3">
                <Link href={`/radar-runs/${run.id}`} className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">
                      {RADAR_RUN_TYPE_LABELS[run.runType] ?? run.runType}
                      {source && <span className="text-muted-foreground"> · {source.name}</span>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(run.startedAt).toLocaleString("pt-BR")}
                      {run.finishedAt && ` — ${new Date(run.finishedAt).toLocaleString("pt-BR")}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-muted-foreground">
                      {run.listingsFound} encontrados · {run.listingsCreated} novos · {run.listingsUpdated} atualizados
                    </span>
                    <StatusBadge label={RADAR_RUN_STATUS_LABELS[run.status] ?? run.status} tone={radarRunStatusTone(run.status)} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <PaginationBar page={page} pageCount={pageCount} totalItems={total} buildHref={buildHref} />
    </div>
  );
}
