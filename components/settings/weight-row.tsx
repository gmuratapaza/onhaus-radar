"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { updateScoreWeight } from "@/app/(dashboard)/settings/weights/actions";

export function WeightRow({
  id,
  label,
  direction,
  weight,
  active,
}: {
  id: string;
  label: string;
  direction: "positive" | "negative";
  weight: string;
  active: boolean;
}) {
  const [value, setValue] = useState(weight);
  const [isActive, setIsActive] = useState(active);
  const [isPending, startTransition] = useTransition();

  function save(next: { weight: number; active: boolean }) {
    startTransition(async () => {
      const result = await updateScoreWeight(id, next);
      if (result?.error) toast.error(result.error);
      else toast.success("Peso atualizado.");
    });
  }

  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-2.5 last:border-0">
      <div className="min-w-0">
        <p className="text-sm">{label}</p>
        <p className="text-xs text-muted-foreground">{direction === "positive" ? "Aumenta o score" : "Reduz o score"}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground">{direction === "positive" ? "+" : "−"}</span>
          <Input
            type="number"
            min={0}
            max={100}
            value={value}
            disabled={isPending}
            onChange={(e) => setValue(e.target.value)}
            onBlur={() => save({ weight: Number(value), active: isActive })}
            className="h-7 w-16 text-xs"
          />
        </div>
        <Switch
          checked={isActive}
          disabled={isPending}
          onCheckedChange={(checked) => {
            const next = checked === true;
            setIsActive(next);
            save({ weight: Number(value), active: next });
          }}
        />
      </div>
    </div>
  );
}
