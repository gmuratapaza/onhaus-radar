import type { Metadata } from "next";
import { GitCompareArrows } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { FiltersBar, type FilterField } from "@/components/shared/filters-bar";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { matchColumns } from "@/components/matches/columns";
import { listMatches } from "@/lib/queries/matches";
import { MATCH_DECISION_LABELS } from "@/lib/labels";
import { MATCH_DECISION } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Comparações — On'Haus Radar" };

function toNumber(value?: string) {
  const n = Number(value);
  return value && Number.isFinite(n) ? n : undefined;
}

export default async function MatchesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = toNumber(params.page) ?? 1;

  const { rows, total, pageCount } = await listMatches({
    decision: params.decisao,
    onhausPropertyId: params.onhausPropertyId,
    externalListingId: params.externalListingId,
    page,
  });

  const filterFields: FilterField[] = [
    {
      type: "select",
      key: "decisao",
      label: "Decisão",
      options: MATCH_DECISION.map((d) => ({ label: MATCH_DECISION_LABELS[d], value: d })),
    },
  ];

  const buildHref = (targetPage: number) => {
    const sp = new URLSearchParams(params as Record<string, string>);
    sp.set("page", String(targetPage));
    return `/matches?${sp.toString()}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-2xl">Comparações</h1>
        <p className="text-sm text-muted-foreground">Pares candidatos gerados pelo motor de deduplicação.</p>
      </div>

      <FiltersBar fields={filterFields} />

      {rows.length === 0 ? (
        <EmptyState
          icon={GitCompareArrows}
          title="Nenhuma comparação encontrada"
          description="Comparações são geradas automaticamente pelo motor de matching a cada execução do radar."
        />
      ) : (
        <DataTable columns={matchColumns} data={rows} />
      )}

      <PaginationBar page={page} pageCount={pageCount} totalItems={total} buildHref={buildHref} />
    </div>
  );
}
