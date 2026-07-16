import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink } from "lucide-react";
import { PropertyPhoto } from "@/components/shared/property-photo";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { COMPARISON_STATUS_LABELS, CONTACT_TYPE_LABELS } from "@/lib/labels";
import { comparisonStatusTone } from "@/lib/status-tones";
import { formatCurrencyBRL } from "@/lib/format";
import type { listExternalListings } from "@/lib/queries/external-listings";

type Row = Awaited<ReturnType<typeof listExternalListings>>["rows"][number];

export const externalListingColumns: ColumnDef<Row>[] = [
  {
    id: "photo",
    header: "",
    enableSorting: false,
    cell: ({ row }) => (
      <PropertyPhoto src={row.original.listing.mainImage} alt={row.original.listing.title} className="size-12 rounded-md" />
    ),
  },
  {
    id: "title",
    header: "Imóvel",
    cell: ({ row }) => (
      <div className="max-w-[220px]">
        <Link href={`/external-listings/${row.original.listing.id}`} className="line-clamp-1 text-sm font-medium hover:underline">
          {row.original.listing.title}
        </Link>
        <p className="text-xs text-muted-foreground">
          {row.original.listing.neighborhood ?? "Bairro não informado"}
        </p>
      </div>
    ),
  },
  {
    id: "source",
    header: "Fonte",
    cell: ({ row }) => (
      <div className="text-xs">
        <p>{row.original.source.name}</p>
        <p className="text-muted-foreground">{row.original.listing.advertiserName ?? "Anunciante não identificado"}</p>
      </div>
    ),
  },
  {
    id: "price",
    header: "Preço",
    accessorFn: (row) => Number(row.listing.price ?? 0),
    cell: ({ row }) => <span className="text-sm font-medium">{formatCurrencyBRL(row.original.listing.price)}</span>,
  },
  {
    id: "sourceCount",
    header: "Fontes",
    cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.sourceCount}</span>,
  },
  {
    id: "contact",
    header: "Contato",
    enableSorting: false,
    cell: ({ row }) => {
      const c = row.original.contact;
      if (!c) return <span className="text-xs text-muted-foreground">Nenhum</span>;
      return (
        <div className="text-xs">
          <p>{c.name ?? "Não identificado"}</p>
          <p className="text-muted-foreground">{CONTACT_TYPE_LABELS[c.contactType] ?? c.contactType}</p>
        </div>
      );
    },
  },
  {
    id: "comparisonStatus",
    header: "Classificação",
    cell: ({ row }) => (
      <StatusBadge
        label={COMPARISON_STATUS_LABELS[row.original.listing.comparisonStatus] ?? row.original.listing.comparisonStatus}
        tone={comparisonStatusTone(row.original.listing.comparisonStatus)}
      />
    ),
  },
  {
    id: "score",
    header: "Score",
    cell: ({ row }) =>
      row.original.opportunityScore != null ? (
        <span className="font-heading text-sm">{row.original.opportunityScore}</span>
      ) : (
        <span className="text-xs text-muted-foreground">—</span>
      ),
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    cell: ({ row }) => (
      <Button
        variant="ghost"
        size="icon-sm"
        render={<Link href={row.original.listing.url} target="_blank" rel="noreferrer" />}
      >
        <ExternalLink className="size-3.5" />
      </Button>
    ),
  },
];
