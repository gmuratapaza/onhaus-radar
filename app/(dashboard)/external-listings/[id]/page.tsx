import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Lock } from "lucide-react";
import { getExternalListingById } from "@/lib/queries/external-listings";
import { getCurrentUser } from "@/lib/auth/current-user";
import { isAtLeast } from "@/lib/auth/guards";
import { PropertyPhoto } from "@/components/shared/property-photo";
import { StatusBadge } from "@/components/shared/status-badge";
import { ADVERTISER_TYPE_LABELS, COMPARISON_STATUS_LABELS, CONTACT_TYPE_LABELS, PURPOSE_LABELS } from "@/lib/labels";
import { comparisonStatusTone } from "@/lib/status-tones";
import { formatArea, formatCurrencyBRL } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { PriorityBadge } from "@/components/shared/priority-badge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = await getExternalListingById(id);
  return { title: data ? `${data.listing.title} — On'Haus Radar` : "Anúncio não encontrado" };
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm">{value ?? "—"}</p>
    </div>
  );
}

export default async function ExternalListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [data, user] = await Promise.all([getExternalListingById(id), getCurrentUser()]);
  if (!data) notFound();
  const { listing, source, images, contacts, opportunity } = data;
  const gallery = [listing.mainImage, ...images.map((i) => i.imageUrl)].filter(Boolean) as string[];
  const canSeeContactDetails = user ? isAtLeast(user, "analista") : false;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">{source.name}</p>
          <h1 className="font-heading text-2xl">{listing.title}</h1>
          <p className="text-sm text-muted-foreground">
            {listing.neighborhood ?? "Bairro não informado"} · {listing.city}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge
            label={COMPARISON_STATUS_LABELS[listing.comparisonStatus] ?? listing.comparisonStatus}
            tone={comparisonStatusTone(listing.comparisonStatus)}
          />
          <Button variant="outline" size="sm" render={<Link href={listing.url} target="_blank" rel="noreferrer" />}>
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
                  alt={`${listing.title} — foto ${i + 1}`}
                  className="aspect-4/3 w-full rounded-md"
                />
              ))
            ) : (
              <PropertyPhoto src={null} alt={listing.title} className="aspect-4/3 w-full rounded-md sm:col-span-3" />
            )}
          </div>

          {listing.description && (
            <div>
              <h2 className="mb-2 text-sm font-medium">Descrição</h2>
              <p className="text-sm whitespace-pre-line text-muted-foreground">{listing.description}</p>
            </div>
          )}

          <div>
            <h2 className="mb-2 text-sm font-medium">Características</h2>
            <div className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-4">
              <Field label="Tipo" value={listing.propertyType} />
              <Field label="Finalidade" value={PURPOSE_LABELS[listing.purpose] ?? listing.purpose} />
              <Field label="Área privativa" value={formatArea(listing.privateArea)} />
              <Field label="Área total" value={formatArea(listing.totalArea)} />
              <Field label="Dormitórios" value={listing.bedrooms} />
              <Field label="Suítes" value={listing.suites} />
              <Field label="Banheiros" value={listing.bathrooms} />
              <Field label="Vagas" value={listing.parkingSpaces} />
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-medium">Contatos encontrados</h2>
            {contacts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum contato público encontrado para este anúncio.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {contacts.map((c) => (
                  <div key={c.id} className="rounded-lg border border-border bg-card p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{c.name ?? "Nome não informado"}</p>
                      <span className="text-xs text-muted-foreground">{CONTACT_TYPE_LABELS[c.contactType] ?? c.contactType}</span>
                    </div>
                    {canSeeContactDetails ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {[c.phone, c.email, c.whatsapp].filter(Boolean).join(" · ") || "Sem dados de contato direto"}
                      </p>
                    ) : (
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <Lock className="size-3" /> Visível apenas para analista ou superior
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="font-heading text-2xl">{formatCurrencyBRL(listing.price)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {listing.advertiserName ?? "Anunciante não identificado"} ·{" "}
              {ADVERTISER_TYPE_LABELS[listing.advertiserType] ?? listing.advertiserType}
            </p>
          </div>

          {opportunity && (
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium">Oportunidade</h2>
                <PriorityBadge priority={opportunity.priority} />
              </div>
              <p className="mt-2 font-heading text-3xl">{opportunity.score}</p>
              <Link href={`/opportunities/${opportunity.id}`} className="text-xs text-muted-foreground hover:underline">
                Ver detalhes da oportunidade →
              </Link>
            </div>
          )}

          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-medium">Rastreamento</h2>
            <div className="flex flex-col gap-3">
              <Field label="Fonte" value={source.name} />
              <Field label="Primeira detecção" value={new Date(listing.firstSeenAt).toLocaleString("pt-BR")} />
              <Field label="Última verificação" value={new Date(listing.lastSeenAt).toLocaleString("pt-BR")} />
              <Field
                label="Data de publicação"
                value={listing.publicationDate ? new Date(listing.publicationDate).toLocaleDateString("pt-BR") : null}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
