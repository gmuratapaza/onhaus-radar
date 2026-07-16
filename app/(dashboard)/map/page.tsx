import type { Metadata } from "next";
import { PropertyMapLoader } from "@/components/map/property-map-loader";
import { FiltersBar, type FilterField } from "@/components/shared/filters-bar";
import { getMapNeighborhoods, getMapPoints } from "@/lib/queries/map";

export const metadata: Metadata = { title: "Mapa — On'Haus Radar" };

function toNumber(value?: string) {
  const n = Number(value);
  return value && Number.isFinite(n) ? n : undefined;
}

const LEGEND = [
  { color: "#2a78d6", label: "On'Haus" },
  { color: "#008300", label: "Oportunidade nova" },
  { color: "#eda100", label: "Provável duplicado" },
  { color: "#8a8477", label: "Sem correspondência" },
];

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;

  const [points, neighborhoods] = await Promise.all([
    getMapPoints({
      neighborhood: params.bairro,
      priceMin: toNumber(params.precoMin),
      priceMax: toNumber(params.precoMax),
    }),
    getMapNeighborhoods(),
  ]);

  const filterFields: FilterField[] = [
    { type: "select", key: "bairro", label: "Bairro", options: neighborhoods.map((n) => ({ label: n, value: n })) },
    { type: "number-range", key: "preco", label: "Preço (R$)", minKey: "precoMin", maxKey: "precoMax" },
  ];

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl">Mapa</h1>
          <p className="text-sm text-muted-foreground">Imóveis On&apos;Haus, oportunidades e possíveis duplicados no mapa.</p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs">
          {LEGEND.map((item) => (
            <span key={item.label} className="flex items-center gap-1.5">
              <span className="inline-block size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <FiltersBar fields={filterFields} />

      <div className="min-h-[520px] flex-1 overflow-hidden rounded-lg border border-border">
        <PropertyMapLoader points={points} />
      </div>
    </div>
  );
}
