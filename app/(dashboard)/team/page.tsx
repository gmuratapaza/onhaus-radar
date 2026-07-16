import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { CreateUserDialog } from "@/components/team/create-user-dialog";
import { UserRowActions } from "@/components/team/user-row-actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { listUsers } from "@/lib/queries/team";
import { getCurrentUser } from "@/lib/auth/current-user";
import { isAtLeast } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Equipe — On'Haus Radar" };

export default async function TeamPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser || !isAtLeast(currentUser, "gestor")) redirect("/dashboard");
  const isAdmin = isAtLeast(currentUser, "administrador");

  const rows = await listUsers();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl">Equipe</h1>
          <p className="text-sm text-muted-foreground">Cadastro público desabilitado — usuários são criados pelo administrador.</p>
        </div>
        {isAdmin && <CreateUserDialog />}
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Users} title="Nenhum usuário cadastrado" />
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <ul className="divide-y divide-border">
            {rows.map((u) => {
              const initials = u.name
                .split(" ")
                .filter(Boolean)
                .map((p) => p[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();
              return (
                <li key={u.id} className="flex items-center justify-between gap-4 p-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                  <UserRowActions userId={u.id} role={u.role} active={u.active} disabled={!isAdmin || u.id === currentUser.id} />
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
