import Link from "next/link";
import { Bed, Contact, Maximize } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { PropertyPhoto } from "@/components/shared/property-photo";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { OPPORTUNITY_STATUS_LABELS } from "@/lib/labels";
import { opportunityStatusTone } from "@/lib/status-tones";
import { formatArea, formatCurrencyBRL } from "@/lib/format";
import type { listOpportunities } from "@/lib/queries/opportunities";

type Row = Awaited<ReturnType<typeof listOpportunities>>["rows"][number];

export function OpportunityCard({ row }: { row: Row }) {
  const { opportunity, listing, source, assignedUser, contactCount } = row;

  return (
    <Link
      href={`/opportunities/${opportunity.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-4/3 w-full overflow-hidden">
        <PropertyPhoto
          src={listing.mainImage}
          alt={listing.title}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        <PriorityBadge priority={opportunity.priority} className="absolute top-2 left-2" />
        <div className="absolute top-2 right-2 flex size-9 items-center justify-center rounded-full bg-background/90 font-heading text-sm shadow">
          {opportunity.score}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="line-clamp-1 text-sm font-medium">{listing.title}</h3>
        <p className="line-clamp-1 text-xs text-muted-foreground">
          {listing.propertyType} · {listing.neighborhood ?? "Bairro não informado"}
        </p>
        <p className="mt-0.5 font-heading text-base">{formatCurrencyBRL(listing.price)}</p>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {listing.totalArea && (
            <span className="flex items-center gap-1">
              <Maximize className="size-3.5" /> {formatArea(listing.totalArea)}
            </span>
          )}
          {listing.bedrooms != null && (
            <span className="flex items-center gap-1">
              <Bed className="size-3.5" /> {listing.bedrooms}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Contact className="size-3.5" /> {contactCount}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
          <StatusBadge
            label={OPPORTUNITY_STATUS_LABELS[opportunity.status] ?? opportunity.status}
            tone={opportunityStatusTone(opportunity.status)}
          />
          <span className="text-[11px] text-muted-foreground">
            {formatDistanceToNow(listing.firstSeenAt, { addSuffix: true, locale: ptBR })}
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground">
          {source.name} · {assignedUser?.name ?? "Sem corretor responsável"}
        </p>
      </div>
    </Link>
  );
}
