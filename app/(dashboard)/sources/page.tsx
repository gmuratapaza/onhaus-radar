import type { Metadata } from "next";
import { Satellite } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { SourceFormDialog } from "@/components/sources/source-form-dialog";
import { listSources } from "@/lib/queries/sources";
import { getCurrentUser } from "@/lib/auth/current-user";
import { isAtLeast } from "@/lib/auth/guards";
import { INTEGRATION_TYPE_LABELS, SOURCE_FREQUENCY_LABELS, SOURCE_TYPE_LABELS } from "@/lib/labels";

export const metadata: Metadata = { title: "Fontes — On'Haus Radar" };

export default async function SourcesPage() {
  const [rows, user] = await Promise.all([listSources(), getCurrentUser()]);
  const canManage = user ? isAtLeast(user, "gestor") : false;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl">Fontes</h1>
          <p className="text-sm text-muted-foreground">Conectores de coleta — só páginas públicas, sem burlar proteções.</p>
        </div>
        {canManage && <SourceFormDialog />}
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Satellite} title="Nenhuma fonte cadastrada" />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ source, stats }) => (
            <div key={source.id} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">{source.name}</p>
                  <p className="text-xs text-muted-foreground">{source.domain}</p>
                </div>
                <div className="flex items-center gap-1">
                  <StatusBadge label={source.active ? "Ativa" : "Inativa"} tone={source.active ? "success" : "neutral"} />
                  {canManage && (
                    <SourceFormDialog
                      sourceId={source.id}
                      defaultValues={{
                        name: source.name,
                        domain: source.domain,
                        sourceType: source.sourceType as never,
                        integrationType: source.integrationType as never,
                        frequency: source.frequency as never,
                        active: source.active,
                        notes: source.notes ?? "",
                      }}
                    />
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
                <span>{SOURCE_TYPE_LABELS[source.sourceType] ?? source.sourceType}</span>
                <span>·</span>
                <span>{INTEGRATION_TYPE_LABELS[source.integrationType] ?? source.integrationType}</span>
                <span>·</span>
                <span>{SOURCE_FREQUENCY_LABELS[source.frequency] ?? source.frequency}</span>
              </div>

              <div className="mt-2 grid grid-cols-3 gap-2 border-t border-border pt-2 text-center text-xs">
                <div>
                  <p className="font-heading text-base">{stats.totalFound}</p>
                  <p className="text-muted-foreground">Anúncios</p>
                </div>
                <div>
                  <p className="font-heading text-base">{stats.errorRuns}</p>
                  <p className="text-muted-foreground">Erros</p>
                </div>
                <div>
                  <p className="font-heading text-base">{Math.round(stats.avgSeconds)}s</p>
                  <p className="text-muted-foreground">Tempo médio</p>
                </div>
              </div>

              {source.lastError && <p className="text-xs text-status-danger">Último erro: {source.lastError}</p>}
              {source.notes && <p className="text-xs text-muted-foreground">{source.notes}</p>}
              <p className="text-[11px] text-muted-foreground">
                Última execução: {source.lastRunAt ? new Date(source.lastRunAt).toLocaleString("pt-BR") : "Nunca"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
