import type { Metadata } from "next";
import { AlertOctagon, Building2, Contact, DollarSign, Globe2, PlusCircle, Radar, Sparkles, Trash2 } from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import {
  DetectionsChart,
  PriceDistributionChart,
  ProportionBar,
  RankedBarChart,
  StockEvolutionChart,
} from "@/components/dashboard/charts";
import {
  FailingSourcesList,
  LatestNewListingsList,
  LatestPriceChangesList,
  PendingReviewList,
  PriorityOpportunitiesList,
} from "@/components/dashboard/quick-lists";
import { EmptyState } from "@/components/shared/empty-state";
import { RADAR_RUN_STATUS_LABELS } from "@/lib/labels";
import {
  getDashboardKpis,
  getDetectionsByDay,
  getFailingSources,
  getLatestNewListings,
  getLatestPriceChanges,
  getNewVsDuplicated,
  getOnhausStockEvolution,
  getOpportunitiesByNeighborhood,
  getPendingReviewTasks,
  getPriceDistribution,
  getPriorityOpportunities,
  getListingsBySource,
} from "@/lib/queries/dashboard";

export const metadata: Metadata = { title: "Visão geral — On'Haus Radar" };

export default async function DashboardPage() {
  const [
    kpis,
    detections,
    opportunitiesByNeighborhood,
    listingsBySource,
    priceDistribution,
    newVsDuplicated,
    stockEvolution,
    priorityOpportunities,
    latestNewListings,
    latestPriceChanges,
    failingSources,
    pendingReview,
  ] = await Promise.all([
    getDashboardKpis(),
    getDetectionsByDay(),
    getOpportunitiesByNeighborhood(),
    getListingsBySource(),
    getPriceDistribution(),
    getNewVsDuplicated(),
    getOnhausStockEvolution(),
    getPriorityOpportunities(),
    getLatestNewListings(),
    getLatestPriceChanges(),
    getFailingSources(),
    getPendingReviewTasks(),
  ]);

  const hasDetections = detections.some((d) => d.onhaus > 0 || d.externo > 0);
  const hasNeighborhoods = opportunitiesByNeighborhood.length > 0;
  const hasSources = listingsBySource.length > 0;
  const hasPrices = priceDistribution.some((d) => d.onhaus > 0 || d.externo > 0);
  const hasProportion = newVsDuplicated.some((d) => d.value > 0);
  const hasStock = stockEvolution.some((d) => d.total > 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl">Visão geral</h1>
        <p className="text-sm text-muted-foreground">Panorama do estoque On&apos;Haus e do radar de mercado.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <KpiCard label="Imóveis On'Haus ativos" value={kpis.totalOnhaus} icon={Building2} />
        <KpiCard label="Adicionados hoje" value={kpis.addedToday} icon={PlusCircle} tone="success" />
        <KpiCard label="Removidos (7 dias)" value={kpis.removedLast7d} icon={Trash2} />
        <KpiCard label="Anúncios externos hoje" value={kpis.externalToday} icon={Globe2} />
        <KpiCard label="Novas oportunidades" value={kpis.newOpportunities} icon={Sparkles} tone="success" />
        <KpiCard label="Duplicidades detectadas" value={kpis.duplicatesDetected} icon={AlertOctagon} />
        <KpiCard label="Alteração de preço (7 dias)" value={kpis.priceChanges7d} icon={DollarSign} />
        <KpiCard label="Contatos públicos encontrados" value={kpis.contactsFound} icon={Contact} />
        <KpiCard
          label="Última execução do radar"
          value={kpis.lastRun ? RADAR_RUN_STATUS_LABELS[kpis.lastRun.status] : "—"}
          icon={Radar}
          hint={kpis.lastRun ? new Date(kpis.lastRun.startedAt).toLocaleString("pt-BR") : "Nenhuma execução ainda"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard title="Imóveis detectados por dia" description="Últimos 14 dias, On'Haus vs. mercado externo">
          {hasDetections ? (
            <DetectionsChart data={detections} />
          ) : (
            <EmptyState icon={Radar} title="Sem detecções nos últimos 14 dias" />
          )}
        </ChartCard>

        <ChartCard title="Evolução do estoque On'Haus" description="Total acumulado de imóveis ativos, últimos 30 dias">
          {hasStock ? (
            <StockEvolutionChart data={stockEvolution} />
          ) : (
            <EmptyState icon={Building2} title="Ainda sem histórico de estoque" />
          )}
        </ChartCard>

        <ChartCard title="Oportunidades por bairro" description="Top bairros com mais oportunidades abertas">
          {hasNeighborhoods ? (
            <RankedBarChart
              data={opportunitiesByNeighborhood}
              dataKey="value"
              categoryKey="neighborhood"
              color="var(--viz-onhaus)"
              name="Oportunidades"
            />
          ) : (
            <EmptyState icon={Sparkles} title="Nenhuma oportunidade por bairro ainda" />
          )}
        </ChartCard>

        <ChartCard title="Anúncios por origem" description="Volume de anúncios externos por fonte">
          {hasSources ? (
            <RankedBarChart
              data={listingsBySource}
              dataKey="value"
              categoryKey="source"
              color="var(--viz-externo)"
              name="Anúncios"
            />
          ) : (
            <EmptyState icon={Globe2} title="Nenhuma fonte com anúncios ainda" />
          )}
        </ChartCard>

        <ChartCard title="Distribuição por faixa de preço" description="On'Haus vs. mercado externo">
          {hasPrices ? (
            <PriceDistributionChart data={priceDistribution} />
          ) : (
            <EmptyState icon={DollarSign} title="Sem imóveis com preço cadastrado" />
          )}
        </ChartCard>

        <ChartCard title="Imóveis novos vs. duplicados" description="Classificação dos anúncios externos encontrados">
          {hasProportion ? (
            <ProportionBar data={newVsDuplicated} />
          ) : (
            <EmptyState icon={AlertOctagon} title="Nenhum anúncio externo classificado ainda" />
          )}
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <PriorityOpportunitiesList data={priorityOpportunities} />
        <LatestNewListingsList data={latestNewListings} />
        <LatestPriceChangesList data={latestPriceChanges} />
        <FailingSourcesList data={failingSources} />
        <PendingReviewList data={pendingReview} />
      </div>
    </div>
  );
}
