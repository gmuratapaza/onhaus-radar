import type { Metadata } from "next";
import { History } from "lucide-react";
import { FiltersBar, type FilterField } from "@/components/shared/filters-bar";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { getActivityEntityTypes, listActivityLogs } from "@/lib/queries/activity-log";
import { humanize } from "@/lib/text";

export const metadata: Metadata = { title: "Histórico — On'Haus Radar" };

function toNumber(value?: string) {
  const n = Number(value);
  return value && Number.isFinite(n) ? n : undefined;
}

export default async function AuditLogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = toNumber(params.page) ?? 1;

  const [{ rows, total, pageCount }, entityTypes] = await Promise.all([
    listActivityLogs({ entityType: params.tipo, entityId: params.entityId, page }),
    getActivityEntityTypes(),
  ]);

  const filterFields: FilterField[] = [
    {
      type: "select",
      key: "tipo",
      label: "Tipo de entidade",
      options: entityTypes.map((t) => ({ label: humanize(t), value: t })),
    },
  ];

  const buildHref = (targetPage: number) => {
    const sp = new URLSearchParams(params as Record<string, string>);
    sp.set("page", String(targetPage));
    return `/audit-log?${sp.toString()}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-2xl">Histórico</h1>
        <p className="text-sm text-muted-foreground">Trilha de auditoria de alterações e ações de usuários.</p>
      </div>

      <FiltersBar fields={filterFields} />

      {rows.length === 0 ? (
        <EmptyState icon={History} title="Nenhum evento registrado ainda" />
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <ul className="divide-y divide-border">
            {rows.map(({ log, user }) => (
              <li key={log.id} className="flex items-start justify-between gap-4 p-3">
                <div>
                  <p className="text-sm">
                    <span className="font-medium">{humanize(log.action)}</span>{" "}
                    <span className="text-muted-foreground">· {humanize(log.entityType)}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{user?.name ?? "Sistema (execução automática)"}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(log.createdAt).toLocaleString("pt-BR")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <PaginationBar page={page} pageCount={pageCount} totalItems={total} buildHref={buildHref} />
    </div>
  );
}
