import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { GitCompareArrows } from "lucide-react";
import { PropertyPhoto } from "@/components/shared/property-photo";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { MATCH_DECISION_LABELS } from "@/lib/labels";
import { matchDecisionTone } from "@/lib/status-tones";
import type { listMatches } from "@/lib/queries/matches";

type Row = Awaited<ReturnType<typeof listMatches>>["rows"][number];

export const matchColumns: ColumnDef<Row>[] = [
  {
    id: "external",
    header: "Imóvel externo",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <PropertyPhoto src={row.original.externalListing.mainImage} alt="" className="size-10 rounded-md" />
        <span className="line-clamp-2 max-w-[180px] text-sm">{row.original.externalListing.title}</span>
      </div>
    ),
  },
  {
    id: "onhaus",
    header: "Imóvel On'Haus",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <PropertyPhoto src={row.original.onhausProperty.mainImage} alt="" className="size-10 rounded-md" />
        <span className="line-clamp-2 max-w-[180px] text-sm">{row.original.onhausProperty.title}</span>
      </div>
    ),
  },
  {
    id: "overallSimilarity",
    header: "Similaridade",
    cell: ({ row }) => (
      <span className="font-heading text-sm">{Math.round(Number(row.original.match.overallSimilarity) * 100)}%</span>
    ),
  },
  {
    id: "decision",
    header: "Decisão",
    cell: ({ row }) => (
      <StatusBadge
        label={MATCH_DECISION_LABELS[row.original.match.decision] ?? row.original.match.decision}
        tone={matchDecisionTone(row.original.match.decision)}
      />
    ),
  },
  {
    id: "actions",
    header: "",
    enableSorting: false,
    cell: ({ row }) => (
      <Button variant="outline" size="sm" render={<Link href={`/matches/${row.original.match.id}/compare`} />}>
        <GitCompareArrows className="size-3.5" /> Comparar
      </Button>
    ),
  },
];
