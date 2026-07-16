import type { Metadata } from "next";
import Link from "next/link";
import { SlidersHorizontal, Palette, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/current-user";
import { ROLE_LABELS } from "@/lib/labels";

export const metadata: Metadata = { title: "Configurações — On'Haus Radar" };

export default async function SettingsPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-2xl">Configurações</h1>
        <p className="text-sm text-muted-foreground">Preferências gerais do sistema.</p>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <h2 className="mb-2 text-sm font-medium">Sua conta</h2>
        <p className="text-sm">{user?.name}</p>
        <p className="text-xs text-muted-foreground">
          {user?.email} · {user ? ROLE_LABELS[user.role] : ""}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Link
          href="/settings/weights"
          className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4 transition-shadow hover:shadow-md"
        >
          <SlidersHorizontal className="size-5 text-muted-foreground" />
          <p className="text-sm font-medium">Pesos do score</p>
          <p className="text-xs text-muted-foreground">Ajuste os critérios que compõem o score de oportunidade (0–100).</p>
        </Link>

        <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
          <Palette className="size-5 text-muted-foreground" />
          <p className="text-sm font-medium">Identidade visual</p>
          <p className="text-xs text-muted-foreground">
            Placeholders da marca ficam em <code>/public/brand</code>. Veja{" "}
            <code>docs/branding.md</code> para substituir pela logo oficial.
          </p>
        </div>

        <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
          <ShieldCheck className="size-5 text-muted-foreground" />
          <p className="text-sm font-medium">Privacidade e retenção</p>
          <p className="text-xs text-muted-foreground">
            Telefone/e-mail de contatos só ficam visíveis para papéis analista ou superior. Contatos marcados como
            &quot;não contatar&quot; nunca são exibidos como sugestão de abordagem.
          </p>
        </div>
      </div>
    </div>
  );
}
