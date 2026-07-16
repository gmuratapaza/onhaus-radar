import Link from "next/link";
import { Bed, Car, Maximize } from "lucide-react";
import type { InferSelectModel } from "drizzle-orm";
import { StatusBadge } from "@/components/shared/status-badge";
import { PropertyPhoto } from "@/components/shared/property-photo";
import { PROPERTY_STATUS_LABELS } from "@/lib/labels";
import { propertyStatusTone } from "@/lib/status-tones";
import { formatArea, formatCurrencyBRL } from "@/lib/format";
import type { onhausProperties } from "@/lib/db/schema";

type Property = InferSelectModel<typeof onhausProperties>;

export function OnhausPropertyCard({ property }: { property: Property }) {
  return (
    <Link
      href={`/onhaus-properties/${property.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-4/3 w-full overflow-hidden">
        <PropertyPhoto
          src={property.mainImage}
          alt={property.title}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        <StatusBadge
          label={PROPERTY_STATUS_LABELS[property.status] ?? property.status}
          tone={propertyStatusTone(property.status)}
          className="absolute top-2 left-2"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="text-xs text-muted-foreground">{property.onhausCode}</p>
        <h3 className="line-clamp-1 text-sm font-medium">{property.title}</h3>
        <p className="line-clamp-1 text-xs text-muted-foreground">
          {property.neighborhood ?? "Bairro não informado"} · {property.city}
        </p>
        <p className="mt-1 font-heading text-base">{formatCurrencyBRL(property.price)}</p>
        <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
          {property.totalArea && (
            <span className="flex items-center gap-1">
              <Maximize className="size-3.5" /> {formatArea(property.totalArea)}
            </span>
          )}
          {property.bedrooms != null && (
            <span className="flex items-center gap-1">
              <Bed className="size-3.5" /> {property.bedrooms}
            </span>
          )}
          {property.parkingSpaces != null && (
            <span className="flex items-center gap-1">
              <Car className="size-3.5" /> {property.parkingSpaces}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
