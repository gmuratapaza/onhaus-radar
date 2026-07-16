import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getMatchById } from "@/lib/queries/matches";
import { PropertyPhoto } from "@/components/shared/property-photo";
import { StatusBadge } from "@/components/shared/status-badge";
import { SimilarityBar } from "@/components/matches/similarity-bar";
import { MatchDecisionForm } from "@/components/matches/match-decision-form";
import { Button } from "@/components/ui/button";
import { MATCH_DECISION_LABELS, PURPOSE_LABELS } from "@/lib/labels";
import { matchDecisionTone } from "@/lib/status-tones";
import { formatArea, formatCurrencyBRL } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = await getMatchById(id);
  return { title: data ? "Comparação de imóveis — On'Haus Radar" : "Comparação não encontrada" };
}

function CompareRow({
  label,
  left,
  right,
}: {
  label: string;
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 border-b border-border py-3 last:border-0">
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm">{left ?? "—"}</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm">{right ?? "—"}</p>
      </div>
    </div>
  );
}

export default async function CompareMatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getMatchById(id);
  if (!data) notFound();
  const { match, externalListing, onhausProperty, externalSource, reviewer, externalImages, onhausImages } = data;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl">Comparação de imóveis</h1>
          <p className="text-sm text-muted-foreground">
            {externalSource.name} · Similaridade geral{" "}
            <span className="font-medium text-foreground">{Math.round(Number(match.overallSimilarity) * 100)}%</span>
          </p>
        </div>
        <StatusBadge
          label={MATCH_DECISION_LABELS[match.decision] ?? match.decision}
          tone={matchDecisionTone(match.decision)}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_1fr_280px]">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Imóvel externo</h2>
            <Button
              variant="ghost"
              size="icon-sm"
              render={<Link href={externalListing.url} target="_blank" rel="noreferrer" />}
            >
              <ExternalLink className="size-3.5" />
            </Button>
          </div>
          <PropertyPhoto src={externalListing.mainImage} alt={externalListing.title} className="aspect-4/3 w-full rounded-lg" />
          {externalImages.length > 1 && (
            <div className="grid grid-cols-4 gap-1.5">
              {externalImages.slice(0, 4).map((img) => (
                <PropertyPhoto key={img.id} src={img.imageUrl} alt="" className="aspect-square w-full rounded-md" />
              ))}
            </div>
          )}
          <Link href={`/external-listings/${externalListing.id}`} className="text-sm font-medium hover:underline">
            {externalListing.title}
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Imóvel On&apos;Haus</h2>
            <Button variant="ghost" size="icon-sm" render={<Link href={onhausProperty.url} target="_blank" rel="noreferrer" />}>
              <ExternalLink className="size-3.5" />
            </Button>
          </div>
          <PropertyPhoto src={onhausProperty.mainImage} alt={onhausProperty.title} className="aspect-4/3 w-full rounded-lg" />
          {onhausImages.length > 1 && (
            <div className="grid grid-cols-4 gap-1.5">
              {onhausImages.slice(0, 4).map((img) => (
                <PropertyPhoto key={img.id} src={img.imageUrl} alt="" className="aspect-square w-full rounded-md" />
              ))}
            </div>
          )}
          <Link href={`/onhaus-properties/${onhausProperty.id}`} className="text-sm font-medium hover:underline">
            {onhausProperty.title}
          </Link>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-medium">Similaridade</h2>
            <div className="flex flex-col gap-3">
              <SimilarityBar label="Fotos" value={match.imageSimilarity} />
              <SimilarityBar label="Texto" value={match.textSimilarity} />
              <SimilarityBar label="Características" value={match.attributeSimilarity} />
              <SimilarityBar label="Geográfica" value={match.geographicSimilarity} />
              <div className="mt-1 border-t border-border pt-2">
                <SimilarityBar label="Geral" value={match.overallSimilarity} />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-medium">Decisão</h2>
            <MatchDecisionForm matchId={match.id} currentDecision={match.decision} />
            {reviewer && (
              <p className="mt-3 text-xs text-muted-foreground">
                Revisado por {reviewer.name}
                {match.reviewedAt && ` em ${new Date(match.reviewedAt).toLocaleString("pt-BR")}`}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <h2 className="mb-1 text-sm font-medium">Campos lado a lado</h2>
        <div className="grid grid-cols-2 gap-4 border-b border-border pb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          <span>Externo</span>
          <span>On&apos;Haus</span>
        </div>
        <CompareRow label="Preço" left={formatCurrencyBRL(externalListing.price)} right={formatCurrencyBRL(onhausProperty.price)} />
        <CompareRow label="Área total" left={formatArea(externalListing.totalArea)} right={formatArea(onhausProperty.totalArea)} />
        <CompareRow label="Dormitórios" left={externalListing.bedrooms} right={onhausProperty.bedrooms} />
        <CompareRow label="Suítes" left={externalListing.suites} right={onhausProperty.suites} />
        <CompareRow label="Vagas" left={externalListing.parkingSpaces} right={onhausProperty.parkingSpaces} />
        <CompareRow label="Bairro" left={externalListing.neighborhood} right={onhausProperty.neighborhood} />
        <CompareRow
          label="Condomínio"
          left={formatCurrencyBRL(null)}
          right={formatCurrencyBRL(onhausProperty.condominiumFee)}
        />
        <CompareRow label="Finalidade" left={PURPOSE_LABELS[externalListing.purpose]} right={PURPOSE_LABELS[onhausProperty.purpose]} />
        <CompareRow label="Localização" left={externalListing.addressText} right={onhausProperty.addressText} />
        <CompareRow
          label="Data de publicação"
          left={externalListing.publicationDate ? new Date(externalListing.publicationDate).toLocaleDateString("pt-BR") : null}
          right={new Date(onhausProperty.firstSeenAt).toLocaleDateString("pt-BR")}
        />
        <CompareRow label="Descrição" left={externalListing.description} right={onhausProperty.description} />
      </div>
    </div>
  );
}
