import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AlertTriangle, ArrowRight, CheckCircle2, Radar, Sparkles, TrendingUp } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { formatCurrencyBRL } from "@/lib/format";
import type {
  getFailingSources,
  getLatestNewListings,
  getLatestPriceChanges,
  getPendingReviewTasks,
  getPriorityOpportunities,
} from "@/lib/queries/dashboard";

function ListCard({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

export function PriorityOpportunitiesList({ data }: { data: Awaited<ReturnType<typeof getPriorityOpportunities>> }) {
  return (
    <ListCard
      title="Oportunidades prioritárias"
      action={
        <Link href="/opportunities" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          Ver todas <ArrowRight className="size-3" />
        </Link>
      }
    >
      {data.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Nenhuma oportunidade ainda"
          description="Quando o radar encontrar imóveis fora do estoque da On'Haus, eles aparecem aqui ordenados por score."
        />
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {data.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <Link href={`/opportunities/${item.id}`} className="truncate text-sm font-medium hover:underline">
                  {item.title}
                </Link>
                <p className="truncate text-xs text-muted-foreground">
                  {item.neighborhood ?? "Bairro não informado"} · {formatCurrencyBRL(item.price)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="font-heading text-sm">{item.score}</span>
                <PriorityBadge priority={item.priority} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </ListCard>
  );
}

export function LatestNewListingsList({ data }: { data: Awaited<ReturnType<typeof getLatestNewListings>> }) {
  return (
    <ListCard title="Últimos imóveis novos">
      {data.length === 0 ? (
        <EmptyState icon={Radar} title="Nada novo por aqui" description="Novos anúncios detectados na web aparecerão nesta lista." />
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {data.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <Link href={`/external-listings/${item.id}`} className="truncate text-sm font-medium hover:underline">
                  {item.title}
                </Link>
                <p className="truncate text-xs text-muted-foreground">
                  {item.source} · {item.neighborhood ?? "Bairro não informado"}
                </p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatDistanceToNow(item.firstSeenAt, { addSuffix: true, locale: ptBR })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </ListCard>
  );
}

export function LatestPriceChangesList({ data }: { data: Awaited<ReturnType<typeof getLatestPriceChanges>> }) {
  return (
    <ListCard title="Últimas alterações">
      {data.length === 0 ? (
        <EmptyState icon={TrendingUp} title="Sem alterações recentes" description="Mudanças de preço detectadas pelo radar aparecem aqui." />
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {data.map((item) => {
            const delta = Number(item.newPrice) - Number(item.oldPrice);
            return (
              <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatCurrencyBRL(item.oldPrice)} → {formatCurrencyBRL(item.newPrice)}
                  </p>
                </div>
                <span className={`shrink-0 text-xs font-medium ${delta < 0 ? "text-status-success" : "text-status-danger"}`}>
                  {delta < 0 ? "↓" : "↑"} {formatCurrencyBRL(Math.abs(delta))}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </ListCard>
  );
}

export function FailingSourcesList({ data }: { data: Awaited<ReturnType<typeof getFailingSources>> }) {
  return (
    <ListCard
      title="Fontes com falha"
      action={
        <Link href="/sources" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          Ver fontes <ArrowRight className="size-3" />
        </Link>
      }
    >
      {data.length === 0 ? (
        <EmptyState icon={CheckCircle2} title="Todas as fontes operando normalmente" />
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {data.map((item) => (
            <li key={item.id} className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-status-danger" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="truncate text-xs text-muted-foreground">{item.lastError}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </ListCard>
  );
}

export function PendingReviewList({ data }: { data: Awaited<ReturnType<typeof getPendingReviewTasks>> }) {
  return (
    <ListCard
      title="Tarefas pendentes de revisão"
      action={
        <Link href="/matches" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          Ver comparações <ArrowRight className="size-3" />
        </Link>
      }
    >
      {data.length === 0 ? (
        <EmptyState icon={CheckCircle2} title="Nenhuma revisão pendente" />
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {data.map((item) => (
            <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
              <Link href={`/matches/${item.id}/compare`} className="text-sm font-medium hover:underline">
                {item.externalTitle}
              </Link>
              <p className="truncate text-xs text-muted-foreground">possível correspondência com &quot;{item.onhausTitle}&quot;</p>
            </li>
          ))}
        </ul>
      )}
    </ListCard>
  );
}
