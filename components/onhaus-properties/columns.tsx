import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import type { InferSelectModel } from "drizzle-orm";
import { Bed, Car, ExternalLink, Maximize } from "lucide-react";
import { PropertyPhoto } from "@/components/shared/property-photo";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { PROPERTY_STATUS_LABELS, PURPOSE_LABELS } from "@/lib/labels";
import { propertyStatusTone } from "@/lib/status-tones";
import { formatArea, formatCurrencyBRL } from "@/lib/format";
import type { onhausProperties } from "@/lib/db/schema";

type Property = InferSelectModel<typeof onhausProperties>;

export const onhausPropertyColumns: ColumnDef<Property>[] = [
  {
    id: "photo",
    header: "",
    enableSorting: false,
    cell: ({ row }) => (
      <PropertyPhoto src={row.original.mainImage} alt={row.original.title} className="size-12 rounded-md" />
    ),
  },
  {
    accessorKey: "title",
    header: "Imóvel",
    cell: ({ row }) => (
      <div className="max-w-[220px]">
        <p className="text-xs text-muted-foreground">{row.original.onhausCode}</p>
        <Link href={`/onhaus-properties/${row.original.id}`} className="line-clamp-1 text-sm font-medium hover:underline">
          {row.original.title}
        </Link>
      </div>
    ),
  },
  {
    accessorKey: "propertyType",
    header: "Tipo / Finalidade",
    cell: ({ row }) => (
      <div className="text-xs">
        <p className="capitalize">{row.original.propertyType}</p>
        <p className="text-muted-foreground">{PURPOSE_LABELS[row.original.purpose] ?? row.original.purpose}</p>
      </div>
    ),
  },
  {
    accessorKey: "neighborhood",
    header: "Localização",
    cell: ({ row }) => (
      <div className="text-xs">
        <p>{row.original.neighborhood ?? "—"}</p>
        <p className="text-muted-foreground">{row.original.city}</p>
      </div>
    ),
  },
  {
    accessorKey: "price",
    header: "Preço",
    cell: ({ row }) => <span className="text-sm font-medium">{formatCurrencyBRL(row.original.price)}</span>,
  },
  {
    id: "attributes",
    header: "Características",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
        {row.original.totalArea && (
          <span className="flex items-center gap-1">
            <Maximize className="size-3.5" /> {formatArea(row.original.totalArea)}
          </span>
        )}
        {row.original.bedrooms != null && (
          <span className="flex items-center gap-1">
            <Bed className="size-3.5" /> {row.original.bedrooms}
          </span>
        )}
        {row.original.parkingSpaces != null && (
          <span className="flex items-center gap-1">
            <Car className="size-3.5" /> {row.original.parkingSpaces}
          </span>
        )}
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge
        label={PROPERTY_STATUS_LABELS[row.original.status] ?? row.original.status}
        tone={propertyStatusTone(row.original.status)}
      />
    ),
  },
  {
    accessorKey: "lastCheckedAt",
    header: "Última verificação",
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground">
        {new Date(row.original.lastCheckedAt).toLocaleDateString("pt-BR")}
      </span>
    ),
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center justify-end gap-1">
        <Button variant="ghost" size="icon-sm" render={<Link href={row.original.url} target="_blank" rel="noreferrer" />}>
          <ExternalLink className="size-3.5" />
        </Button>
      </div>
    ),
  },
];
