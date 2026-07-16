import type { Metadata } from "next";
import { Globe2 } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { FiltersBar, type FilterField } from "@/components/shared/filters-bar";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { externalListingColumns } from "@/components/external-listings/columns";
import { getExternalListingFilterOptions, listExternalListings } from "@/lib/queries/external-listings";
import { COMPARISON_STATUS_LABELS, LISTING_STATUS_LABELS } from "@/lib/labels";
import { COMPARISON_STATUS, LISTING_STATUS } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Imóveis externos — On'Haus Radar" };

function toNumber(value?: string) {
  const n = Number(value);
  return value && Number.isFinite(n) ? n : undefined;
}

export default async function ExternalListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = toNumber(params.page) ?? 1;

  const filters = {
    neighborhood: params.bairro,
    sourceId: params.fonte,
    comparisonStatus: params.classificacao,
    status: params.status,
    priceMin: toNumber(params.precoMin),
    priceMax: toNumber(params.precoMax),
    page,
  };

  const [{ rows, total, pageCount }, filterOptions] = await Promise.all([
    listExternalListings(filters),
    getExternalListingFilterOptions(),
  ]);

  const filterFields: FilterField[] = [
    {
      type: "select",
      key: "bairro",
      label: "Bairro",
      options: filterOptions.neighborhoods.map((n) => ({ label: n, value: n })),
    },
    {
      type: "select",
      key: "fonte",
      label: "Fonte",
      options: filterOptions.sources.map((s) => ({ label: s.name, value: s.id })),
    },
    {
      type: "select",
      key: "classificacao",
      label: "Classificação",
      options: COMPARISON_STATUS.map((s) => ({ label: COMPARISON_STATUS_LABELS[s], value: s })),
    },
    {
      type: "select",
      key: "status",
      label: "Status",
      options: LISTING_STATUS.map((s) => ({ label: LISTING_STATUS_LABELS[s], value: s })),
    },
    { type: "number-range", key: "preco", label: "Preço (R$)", minKey: "precoMin", maxKey: "precoMax" },
  ];

  const buildHref = (targetPage: number) => {
    const sp = new URLSearchParams(params as Record<string, string>);
    sp.set("page", String(targetPage));
    return `/external-listings?${sp.toString()}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-2xl">Imóveis externos</h1>
        <p className="text-sm text-muted-foreground">Anúncios encontrados em portais, imobiliárias e corretores.</p>
      </div>

      <FiltersBar fields={filterFields} />

      {rows.length === 0 ? (
        <EmptyState
          icon={Globe2}
          title="Nenhum anúncio externo encontrado"
          description="Cadastre fontes em Fontes e execute o radar para começar a coletar anúncios."
        />
      ) : (
        <DataTable columns={externalListingColumns} data={rows} />
      )}

      <PaginationBar page={page} pageCount={pageCount} totalItems={total} buildHref={buildHref} />
    </div>
  );
}
