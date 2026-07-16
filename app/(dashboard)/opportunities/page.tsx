import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { FiltersBar, type FilterField } from "@/components/shared/filters-bar";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { listOpportunities } from "@/lib/queries/opportunities";
import { OPPORTUNITY_PRIORITY_LABELS, OPPORTUNITY_STATUS_LABELS } from "@/lib/labels";
import { OPPORTUNITY_PRIORITY, OPPORTUNITY_STATUS } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Oportunidades — On'Haus Radar" };

function toNumber(value?: string) {
  const n = Number(value);
  return value && Number.isFinite(n) ? n : undefined;
}

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = toNumber(params.page) ?? 1;

  const { rows, total, pageCount } = await listOpportunities({
    status: params.status,
    priority: params.prioridade,
    neighborhood: params.bairro,
    page,
  });

  const filterFields: FilterField[] = [
    {
      type: "select",
      key: "prioridade",
      label: "Prioridade",
      options: OPPORTUNITY_PRIORITY.map((p) => ({ label: OPPORTUNITY_PRIORITY_LABELS[p], value: p })),
    },
    {
      type: "select",
      key: "status",
      label: "Status",
      options: OPPORTUNITY_STATUS.map((s) => ({ label: OPPORTUNITY_STATUS_LABELS[s], value: s })),
    },
  ];

  const buildHref = (targetPage: number) => {
    const sp = new URLSearchParams(params as Record<string, string>);
    sp.set("page", String(targetPage));
    return `/opportunities?${sp.toString()}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-2xl">Oportunidades</h1>
        <p className="text-sm text-muted-foreground">
          Imóveis externos que provavelmente ainda não estão no estoque da On&apos;Haus.
        </p>
      </div>

      <FiltersBar fields={filterFields} />

      {rows.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Nenhuma oportunidade encontrada"
          description="Oportunidades aparecem aqui quando o radar encontra imóveis externos sem correspondência no estoque da On'Haus."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((row) => (
            <OpportunityCard key={row.opportunity.id} row={row} />
          ))}
        </div>
      )}

      <PaginationBar page={page} pageCount={pageCount} totalItems={total} buildHref={buildHref} />
    </div>
  );
}
