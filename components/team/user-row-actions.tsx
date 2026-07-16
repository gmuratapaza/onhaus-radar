"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { updateUser } from "@/app/(dashboard)/team/actions";
import { USER_ROLES, type UserRole } from "@/lib/db/schema";
import { ROLE_LABELS } from "@/lib/labels";

export function UserRowActions({
  userId,
  role,
  active,
  disabled,
}: {
  userId: string;
  role: string;
  active: boolean;
  disabled?: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  function save(next: { role: UserRole; active: boolean }) {
    startTransition(async () => {
      const result = await updateUser(userId, next);
      if (result?.error) toast.error(result.error);
      else toast.success("Usuário atualizado.");
    });
  }

  return (
    <div className="flex items-center gap-3">
      <Select
        value={role}
        disabled={disabled || isPending}
        onValueChange={(value) => save({ role: value as UserRole, active })}
      >
        <SelectTrigger size="sm" className="w-40 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {USER_ROLES.map((r) => (
            <SelectItem key={r} value={r}>
              {ROLE_LABELS[r]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Switch
        checked={active}
        disabled={disabled || isPending}
        onCheckedChange={(value) => save({ role: role as UserRole, active: value === true })}
      />
    </div>
  );
}
