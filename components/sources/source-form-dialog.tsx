"use client";

import { useState, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, Settings2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { sourceSchema, type SourceInput } from "@/lib/validations/sources";
import { createSource, updateSource } from "@/app/(dashboard)/sources/actions";
import { INTEGRATION_TYPE, SOURCE_FREQUENCY, SOURCE_TYPE } from "@/lib/db/schema";
import { INTEGRATION_TYPE_LABELS, SOURCE_FREQUENCY_LABELS, SOURCE_TYPE_LABELS } from "@/lib/labels";

const DEFAULTS: SourceInput = {
  name: "",
  domain: "",
  sourceType: "portal",
  integrationType: "manual",
  frequency: "daily",
  active: true,
  notes: "",
};

export function SourceFormDialog({
  sourceId,
  defaultValues,
}: {
  sourceId?: string;
  defaultValues?: SourceInput;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const isEdit = Boolean(sourceId);

  const { control, register, handleSubmit, reset } = useForm<SourceInput>({
    resolver: zodResolver(sourceSchema),
    defaultValues: defaultValues ?? DEFAULTS,
  });

  const onSubmit = (values: SourceInput) => {
    startTransition(async () => {
      const result = isEdit ? await updateSource(sourceId!, values) : await createSource(values);
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success(isEdit ? "Fonte atualizada." : "Fonte criada.");
      setOpen(false);
      if (!isEdit) reset(DEFAULTS);
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          isEdit ? (
            <Button variant="ghost" size="icon-sm" aria-label="Editar fonte">
              <Settings2 className="size-3.5" />
            </Button>
          ) : (
            <Button size="sm" className="gap-1.5">
              <Plus className="size-3.5" /> Nova fonte
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar fonte" : "Nova fonte"}</DialogTitle>
          <DialogDescription>Conectores seguem apenas páginas públicas — nunca burlam autenticação ou CAPTCHA.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" {...register("name")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="domain">Domínio</Label>
            <Input id="domain" placeholder="www.exemplo.com.br" {...register("domain")} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Tipo</Label>
              <Controller
                control={control}
                name="sourceType"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SOURCE_TYPE.map((t) => (
                        <SelectItem key={t} value={t}>
                          {SOURCE_TYPE_LABELS[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Integração</Label>
              <Controller
                control={control}
                name="integrationType"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {INTEGRATION_TYPE.map((t) => (
                        <SelectItem key={t} value={t}>
                          {INTEGRATION_TYPE_LABELS[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Frequência</Label>
            <Controller
              control={control}
              name="frequency"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SOURCE_FREQUENCY.map((f) => (
                      <SelectItem key={f} value={f}>
                        {SOURCE_FREQUENCY_LABELS[f]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <Label htmlFor="active" className="font-normal">
              Ativa
            </Label>
            <Controller
              control={control}
              name="active"
              render={({ field }) => <Switch id="active" checked={field.value} onCheckedChange={field.onChange} />}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notes">Observações</Label>
            <Textarea id="notes" rows={2} {...register("notes")} />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
