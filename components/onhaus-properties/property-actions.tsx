"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Flag, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markOnhausPropertyForReview, refreshOnhausPropertyManually } from "@/app/(dashboard)/onhaus-properties/[id]/actions";

export function OnhausPropertyActions({ propertyId }: { propertyId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            try {
              await markOnhausPropertyForReview(propertyId);
              toast.success("Imóvel marcado para revisão.");
            } catch {
              toast.error("Não foi possível marcar para revisão.");
            }
          })
        }
      >
        <Flag className="size-3.5" /> Marcar para revisão
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            try {
              await refreshOnhausPropertyManually(propertyId);
              toast.success("Verificação manual registrada.");
            } catch {
              toast.error("Não foi possível atualizar.");
            }
          })
        }
      >
        <RefreshCw className="size-3.5" /> Atualizar manualmente
      </Button>
    </div>
  );
}
