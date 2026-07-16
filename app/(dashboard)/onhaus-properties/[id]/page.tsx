import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getOnhausPropertyById } from "@/lib/queries/onhaus-properties";
import { PropertyPhoto } from "@/components/shared/property-photo";
import { StatusBadge } from "@/components/shared/status-badge";
import { PROPERTY_STATUS_LABELS, PURPOSE_LABELS } from "@/lib/labels";
import { propertyStatusTone } from "@/lib/status-tones";
import { formatArea, formatCurrencyBRL } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { OnhausPropertyActions } from "@/components/onhaus-properties/property-actions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = await getOnhausPropertyById(id);
  return { title: data ? `${data.property.title} — On'Haus Radar` : "Imóvel não encontrado" };
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm">{value ?? "—"}</p>
    </div>
  );
}

export default async function OnhausPropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getOnhausPropertyById(id);
  if (!data) notFound();
  const { property, images } = data;
  const gallery = [property.mainImage, ...images.map((i) => i.imageUrl)].filter(Boolean) as string[];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">{property.onhausCode}</p>
          <h1 className="font-heading text-2xl">{property.title}</h1>
          <p className="text-sm text-muted-foreground">
            {property.neighborhood ?? "Bairro não informado"} · {property.city}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge
            label={PROPERTY_STATUS_LABELS[property.status] ?? property.status}
            tone={propertyStatusTone(property.status)}
          />
          <Button variant="outline" size="sm" render={<Link href={property.url} target="_blank" rel="noreferrer" />}>
            <ExternalLink className="size-3.5" /> Abrir anúncio original
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-4 xl:col-span-2">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {gallery.length > 0 ? (
              gallery.slice(0, 6).map((src, i) => (
                <PropertyPhoto
                  key={src + i}
                  src={src}
                  alt={`${property.title} — foto ${i + 1}`}
                  className="aspect-4/3 w-full rounded-md"
                />
              ))
            ) : (
              <PropertyPhoto src={null} alt={property.title} className="aspect-4/3 w-full rounded-md sm:col-span-3" />
            )}
          </div>

          {property.description && (
            <div>
              <h2 className="mb-2 text-sm font-medium">Descrição</h2>
              <p className="text-sm whitespace-pre-line text-muted-foreground">{property.description}</p>
            </div>
          )}

          <div>
            <h2 className="mb-2 text-sm font-medium">Características</h2>
            <div className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-4">
              <Field label="Tipo" value={property.propertyType} />
              <Field label="Finalidade" value={PURPOSE_LABELS[property.purpose] ?? property.purpose} />
              <Field label="Área privativa" value={formatArea(property.privateArea)} />
              <Field label="Área total" value={formatArea(property.totalArea)} />
              <Field label="Dormitórios" value={property.bedrooms} />
              <Field label="Suítes" value={property.suites} />
              <Field label="Banheiros" value={property.bathrooms} />
              <Field label="Vagas" value={property.parkingSpaces} />
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-medium">Localização</h2>
            <div className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-2">
              <Field label="Endereço" value={property.addressText} />
              <Field
                label="Coordenadas"
                value={property.latitude && property.longitude ? `${property.latitude}, ${property.longitude}` : null}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="font-heading text-2xl">{formatCurrencyBRL(property.price)}</p>
            <div className="mt-3 flex flex-col gap-1.5 text-xs text-muted-foreground">
              {property.condominiumFee && <p>Condomínio: {formatCurrencyBRL(property.condominiumFee)}</p>}
              {property.iptu && <p>IPTU: {formatCurrencyBRL(property.iptu)}</p>}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-medium">Rastreamento</h2>
            <div className="flex flex-col gap-3">
              <Field label="Primeira captura" value={new Date(property.firstSeenAt).toLocaleString("pt-BR")} />
              <Field label="Última verificação" value={new Date(property.lastCheckedAt).toLocaleString("pt-BR")} />
              <Field label="Quantidade de fotos" value={property.photoCount} />
              <Field
                label="Hash do imóvel"
                value={<span className="font-mono text-xs">{property.propertyHash.slice(0, 16)}…</span>}
              />
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-medium">Ações</h2>
            <div className="flex flex-col gap-2">
              <OnhausPropertyActions propertyId={property.id} />
              <Link href={`/audit-log?entityId=${property.id}`} className="text-xs text-muted-foreground hover:underline">
                Consultar histórico completo →
              </Link>
              <Link href={`/matches?onhausPropertyId=${property.id}`} className="text-xs text-muted-foreground hover:underline">
                Ver comparações relacionadas →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
