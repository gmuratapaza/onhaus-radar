import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRadarRunById } from "@/lib/queries/radar-runs";
import { StatusBadge } from "@/components/shared/status-badge";
import { RADAR_RUN_STATUS_LABELS, RADAR_RUN_TYPE_LABELS } from "@/lib/labels";
import { radarRunStatusTone } from "@/lib/status-tones";

export const metadata: Metadata = { title: "Execução do radar — On'Haus Radar" };

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm">{value ?? "—"}</p>
    </div>
  );
}

export default async function RadarRunDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = await getRadarRunById(id);
  if (!row) notFound();
  const { run, source } = row;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl">{RADAR_RUN_TYPE_LABELS[run.runType] ?? run.runType}</h1>
          <p className="text-sm text-muted-foreground">{source?.name ?? "Todas as fontes"}</p>
        </div>
        <StatusBadge label={RADAR_RUN_STATUS_LABELS[run.status] ?? run.status} tone={radarRunStatusTone(run.status)} />
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-4">
        <Field label="Início" value={new Date(run.startedAt).toLocaleString("pt-BR")} />
        <Field label="Término" value={run.finishedAt ? new Date(run.finishedAt).toLocaleString("pt-BR") : "Em execução"} />
        <Field label="Anúncios encontrados" value={run.listingsFound} />
        <Field label="Criados" value={run.listingsCreated} />
        <Field label="Atualizados" value={run.listingsUpdated} />
      </div>

      {Array.isArray(run.errors) && run.errors.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-medium text-status-danger">Erros</h2>
          <pre className="overflow-x-auto rounded-lg border border-border bg-card p-4 text-xs whitespace-pre-wrap">
            {JSON.stringify(run.errors, null, 2)}
          </pre>
        </div>
      )}

      {run.logData != null && (
        <div>
          <h2 className="mb-2 text-sm font-medium">Log</h2>
          <pre className="overflow-x-auto rounded-lg border border-border bg-card p-4 text-xs whitespace-pre-wrap">
            {JSON.stringify(run.logData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
