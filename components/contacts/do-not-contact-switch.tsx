"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { toggleDoNotContact } from "@/app/(dashboard)/contacts/actions";

export function DoNotContactSwitch({ contactId, checked }: { contactId: string; checked: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Switch
      checked={checked}
      disabled={isPending}
      onCheckedChange={(value) =>
        startTransition(async () => {
          try {
            await toggleDoNotContact(contactId, value === true);
            toast.success(value ? "Marcado como 'não contatar'." : "Removido de 'não contatar'.");
          } catch {
            toast.error("Não foi possível atualizar.");
          }
        })
      }
    />
  );
}
