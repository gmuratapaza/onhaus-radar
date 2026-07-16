import type { Metadata } from "next";
import Link from "next/link";
import { Building2, LayoutGrid, List } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { FiltersBar, type FilterField } from "@/components/shared/filters-bar";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { onhausPropertyColumns } from "@/components/onhaus-properties/columns";
import { OnhausPropertyCard } from "@/components/onhaus-properties/property-card";
import { getOnhausPropertyFilterOptions, listOnhausProperties } from "@/lib/queries/onhaus-properties";
import { PROPERTY_STATUS_LABELS, PURPOSE_LABELS } from "@/lib/labels";
import { PROPERTY_STATUS, PURPOSE } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Imóveis On'Haus — On'Haus Radar" };

function toNumber(value?: string) {
  const n = Number(value);
  return value && Number.isFinite(n) ? n : undefined;
}

export default async function OnhausPropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const view = params.view === "cards" ? "cards" : "table";
  const page = toNumber(params.page) ?? 1;

  const filters = {
    neighborhood: params.bairro,
    propertyType: params.tipo,
    purpose: params.finalidade,
    status: params.status,
    priceMin: toNumber(params.precoMin),
    priceMax: toNumber(params.precoMax),
    bedrooms: toNumber(params.dormitorios),
    areaMin: toNumber(params.areaMin),
    areaMax: toNumber(params.areaMax),
    page,
  };

  const [{ rows, total, pageCount }, filterOptions] = await Promise.all([
    listOnhausProperties(filters),
    getOnhausPropertyFilterOptions(),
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
      key: "tipo",
      label: "Tipo",
      options: filterOptions.types.map((t) => ({ label: t, value: t })),
    },
    {
      type: "select",
      key: "finalidade",
      label: "Finalidade",
      options: PURPOSE.map((p) => ({ label: PURPOSE_LABELS[p], value: p })),
    },
    {
      type: "select",
      key: "status",
      label: "Status",
      options: PROPERTY_STATUS.map((s) => ({ label: PROPERTY_STATUS_LABELS[s], value: s })),
    },
    { type: "number-range", key: "preco", label: "Preço (R$)", minKey: "precoMin", maxKey: "precoMax" },
    { type: "number-range", key: "area", label: "Área (m²)", minKey: "areaMin", maxKey: "areaMax" },
  ];

  const buildHref = (targetPage: number) => {
    const sp = new URLSearchParams(params as Record<string, string>);
    sp.set("page", String(targetPage));
    return `/onhaus-properties?${sp.toString()}`;
  };

  const viewHref = (v: "table" | "cards") => {
    const sp = new URLSearchParams(params as Record<string, string>);
    sp.set("view", v);
    sp.delete("page");
    return `/onhaus-properties?${sp.toString()}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl">Imóveis On&apos;Haus</h1>
          <p className="text-sm text-muted-foreground">Base paralela coletada do site público da On&apos;Haus.</p>
        </div>
        <div className="flex items-center gap-0.5 rounded-lg border border-border p-0.5">
          <Button
            variant={view === "table" ? "secondary" : "ghost"}
            size="icon-sm"
            render={<Link href={viewHref("table")} aria-label="Ver em tabela" />}
          >
            <List className="size-4" />
          </Button>
          <Button
            variant={view === "cards" ? "secondary" : "ghost"}
            size="icon-sm"
            render={<Link href={viewHref("cards")} aria-label="Ver em cards" />}
          >
            <LayoutGrid className="size-4" />
          </Button>
        </div>
      </div>

      <FiltersBar fields={filterFields} />

      {rows.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Nenhum imóvel encontrado"
          description="Ajuste os filtros ou aguarde a próxima execução do radar para coletar o site da On'Haus."
        />
      ) : view === "table" ? (
        <DataTable columns={onhausPropertyColumns} data={rows} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rows.map((property) => (
            <OnhausPropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}

      <PaginationBar page={page} pageCount={pageCount} totalItems={total} buildHref={buildHref} />
    </div>
  );
}
