"use client";

import { useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { updateOpportunitySchema, type UpdateOpportunityInput } from "@/lib/validations/opportunities";
import { updateOpportunity } from "@/app/(dashboard)/opportunities/[id]/actions";
import { OPPORTUNITY_STATUS } from "@/lib/db/schema";
import { OPPORTUNITY_STATUS_LABELS } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function OpportunityForm({
  opportunityId,
  defaultValues,
  assignableUsers,
}: {
  opportunityId: string;
  defaultValues: UpdateOpportunityInput;
  assignableUsers: { id: string; name: string }[];
}) {
  const [isPending, startTransition] = useTransition();
  const { control, register, handleSubmit } = useForm<UpdateOpportunityInput>({
    resolver: zodResolver(updateOpportunitySchema),
    defaultValues,
  });

  const onSubmit = (values: UpdateOpportunityInput) => {
    startTransition(async () => {
      const result = await updateOpportunity(opportunityId, values);
      if (result?.error) toast.error(result.error);
      else toast.success("Oportunidade atualizada.");
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label>Status</Label>
        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {OPPORTUNITY_STATUS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {OPPORTUNITY_STATUS_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Corretor responsável</Label>
        <Controller
          control={control}
          name="assignedUserId"
          render={({ field }) => (
            <Select value={field.value || "none"} onValueChange={(v) => field.onChange(v === "none" ? "" : v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Nenhum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhum</SelectItem>
                {assignableUsers.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nextActionAt">Próxima ação (data)</Label>
        <Input id="nextActionAt" type="date" {...register("nextActionAt")} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="notes">Observações</Label>
        <Textarea id="notes" rows={4} {...register("notes")} />
      </div>

      <Button type="submit" disabled={isPending} size="sm">
        {isPending ? "Salvando..." : "Salvar alterações"}
      </Button>
    </form>
  );
}
