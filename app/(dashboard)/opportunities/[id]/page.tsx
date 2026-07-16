import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Lock } from "lucide-react";
import { getAssignableUsers, getOpportunityById } from "@/lib/queries/opportunities";
import { getCurrentUser } from "@/lib/auth/current-user";
import { isAtLeast } from "@/lib/auth/guards";
import { PropertyPhoto } from "@/components/shared/property-photo";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { ScoreBreakdown } from "@/components/opportunities/score-breakdown";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";
import { Button } from "@/components/ui/button";
import { CONTACT_TYPE_LABELS, PURPOSE_LABELS } from "@/lib/labels";
import { formatArea, formatCurrencyBRL } from "@/lib/format";
import type { UpdateOpportunityInput } from "@/lib/validations/opportunities";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = await getOpportunityById(id);
  return { title: data ? `${data.listing.title} — Oportunidade` : "Oportunidade não encontrada" };
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm">{value ?? "—"}</p>
    </div>
  );
}

export default async function OpportunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [data, user, assignableUsers] = await Promise.all([getOpportunityById(id), getCurrentUser(), getAssignableUsers()]);
  if (!data) notFound();
  const { opportunity, listing, source, assignedUser, contacts } = data;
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
          <PriorityBadge priority={opportunity.priority} />
          <Button variant="outline" size="sm" render={<Link href={listing.url} target="_blank" rel="noreferrer" />}>
            <ExternalLink className="size-3.5" /> Ver anúncio
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-4 xl:col-span-2">
          <PropertyPhoto src={listing.mainImage} alt={listing.title} className="aspect-video w-full rounded-lg" />

          <div className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-4">
            <Field label="Tipo" value={listing.propertyType} />
            <Field label="Finalidade" value={PURPOSE_LABELS[listing.purpose] ?? listing.purpose} />
            <Field label="Preço" value={formatCurrencyBRL(listing.price)} />
            <Field label="Área" value={formatArea(listing.totalArea)} />
            <Field label="Dormitórios" value={listing.bedrooms} />
            <Field label="Suítes" value={listing.suites} />
            <Field label="Vagas" value={listing.parkingSpaces} />
            <Field label="Primeira detecção" value={new Date(listing.firstSeenAt).toLocaleDateString("pt-BR")} />
          </div>

          <div>
            <h2 className="mb-2 text-sm font-medium">Contatos encontrados</h2>
            {contacts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum contato público encontrado.</p>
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

          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-medium">Gerenciar oportunidade</h2>
            <OpportunityForm
              opportunityId={opportunity.id}
              defaultValues={{
                status: opportunity.status as UpdateOpportunityInput["status"],
                assignedUserId: opportunity.assignedUserId ?? "",
                nextActionAt: opportunity.nextActionAt
                  ? new Date(opportunity.nextActionAt).toISOString().slice(0, 10)
                  : "",
                notes: opportunity.notes ?? "",
              }}
              assignableUsers={assignableUsers}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <ScoreBreakdown score={opportunity.score} details={opportunity.scoreDetails} />

          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-medium">Resumo</h2>
            <div className="flex flex-col gap-3">
              <Field label="Corretor responsável" value={assignedUser?.name} />
              <Field
                label="Próxima ação"
                value={opportunity.nextActionAt ? new Date(opportunity.nextActionAt).toLocaleDateString("pt-BR") : null}
              />
              <Field label="Observações" value={opportunity.notes} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
