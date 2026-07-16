import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { WeightRow } from "@/components/settings/weight-row";
import { EmptyState } from "@/components/shared/empty-state";
import { SlidersHorizontal } from "lucide-react";
import { listScoreWeights } from "@/lib/queries/settings";
import { getCurrentUser } from "@/lib/auth/current-user";
import { isAtLeast } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Pesos do score — On'Haus Radar" };

export default async function ScoreWeightsPage() {
  const user = await getCurrentUser();
  if (!user || !isAtLeast(user, "administrador")) redirect("/dashboard");

  const rows = await listScoreWeights();
  const positive = rows.filter((r) => r.direction === "positive");
  const negative = rows.filter((r) => r.direction === "negative");

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-2xl">Pesos do score</h1>
        <p className="text-sm text-muted-foreground">
          Ajuste os pesos usados pelo motor de score (0–100). A lógica de cada regra é fixa; apenas o peso é editável.
        </p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={SlidersHorizontal}
          title="Nenhuma regra de score cadastrada"
          description="As regras padrão são criadas pelo seed inicial do banco."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-2 text-sm font-medium text-status-success">Critérios positivos</h2>
            {positive.map((w) => (
              <WeightRow key={w.id} id={w.id} label={w.label} direction="positive" weight={w.weight} active={w.active} />
            ))}
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-2 text-sm font-medium text-status-danger">Critérios negativos</h2>
            {negative.map((w) => (
              <WeightRow key={w.id} id={w.id} label={w.label} direction="negative" weight={w.weight} active={w.active} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
