"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateMatchDecision } from "@/app/(dashboard)/matches/[id]/compare/actions";
import { MATCH_DECISION } from "@/lib/db/schema";
import { MATCH_DECISION_LABELS } from "@/lib/labels";

export function MatchDecisionForm({ matchId, currentDecision }: { matchId: string; currentDecision: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      {MATCH_DECISION.map((decision) => (
        <Button
          key={decision}
          variant={currentDecision === decision ? "default" : "outline"}
          size="sm"
          disabled={isPending}
          className="justify-start"
          onClick={() =>
            startTransition(async () => {
              const result = await updateMatchDecision(matchId, { decision });
              if (result?.error) toast.error(result.error);
              else toast.success("Decisão registrada.");
            })
          }
        >
          {MATCH_DECISION_LABELS[decision]}
        </Button>
      ))}
    </div>
  );
}
