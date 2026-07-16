import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { DoNotContactSwitch } from "@/components/contacts/do-not-contact-switch";
import { CONTACT_TYPE_LABELS } from "@/lib/labels";
import type { listContacts } from "@/lib/queries/contacts";

type Row = Awaited<ReturnType<typeof listContacts>>["rows"][number];

export function getContactColumns(canSeeDetails: boolean): ColumnDef<Row>[] {
  return [
    {
      id: "name",
      header: "Nome informado",
      cell: ({ row }) => (
        <div>
          <p className="text-sm font-medium">{row.original.contact.name ?? "Não informado"}</p>
          {row.original.contact.contactType === "unconfirmed" && (
            <Badge variant="outline" className="mt-0.5 border-transparent bg-muted text-[10px] text-muted-foreground">
              não verificado
            </Badge>
          )}
        </div>
      ),
    },
    {
      id: "contact",
      header: "Telefone / E-mail / WhatsApp",
      cell: ({ row }) => {
        if (!canSeeDetails) {
          return (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Lock className="size-3" /> Restrito
            </span>
          );
        }
        const c = row.original.contact;
        return (
          <div className="text-xs">
            {c.phone && <p>{c.phone}</p>}
            {c.email && <p>{c.email}</p>}
            {c.whatsapp && <p>WhatsApp: {c.whatsapp}</p>}
            {!c.phone && !c.email && !c.whatsapp && <p className="text-muted-foreground">—</p>}
          </div>
        );
      },
    },
    {
      id: "contactType",
      header: "Tipo",
      cell: ({ row }) => (
        <span className="text-xs">{CONTACT_TYPE_LABELS[row.original.contact.contactType] ?? row.original.contact.contactType}</span>
      ),
    },
    {
      id: "listing",
      header: "Imóvel associado",
      cell: ({ row }) => (
        <Link href={`/external-listings/${row.original.listing.id}`} className="line-clamp-1 max-w-[180px] text-sm hover:underline">
          {row.original.listing.title}
        </Link>
      ),
    },
    {
      id: "source",
      header: "Origem",
      cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.contact.source}</span>,
    },
    {
      id: "confidence",
      header: "Confiança",
      cell: ({ row }) =>
        row.original.contact.confidence != null ? (
          <span className="text-xs">{Math.round(Number(row.original.contact.confidence) * 100)}%</span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      id: "createdAt",
      header: "Coletado em",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {new Date(row.original.contact.createdAt).toLocaleDateString("pt-BR")}
        </span>
      ),
    },
    {
      id: "doNotContact",
      header: "Não contatar",
      enableSorting: false,
      cell: ({ row }) =>
        canSeeDetails ? (
          <DoNotContactSwitch contactId={row.original.contact.id} checked={row.original.contact.doNotContact} />
        ) : row.original.contact.doNotContact ? (
          <StatusBadge label="Sim" tone="danger" />
        ) : (
          <span className="text-xs text-muted-foreground">Não</span>
        ),
    },
  ];
}
