"use client";

import { useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function RadarTriggerButton() {
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      try {
        const res = await fetch("/api/radar/trigger", { method: "POST" });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          toast.error(data.error ?? "Não foi possível atualizar o radar.");
          return;
        }
        toast.success("Radar atualizado.");
      } catch {
        toast.error("Erro de conexão ao atualizar o radar.");
      }
    });
  };

  return (
    <Button onClick={handleClick} disabled={isPending} size="sm" className="gap-1.5">
      <RefreshCw className={cn("size-3.5", isPending && "animate-spin")} />
      <span className="hidden sm:inline">Atualizar radar</span>
    </Button>
  );
}
