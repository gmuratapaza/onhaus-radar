import type { Metadata } from "next";
import { Contact } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { FiltersBar, type FilterField } from "@/components/shared/filters-bar";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { getContactColumns } from "@/components/contacts/columns";
import { listContacts } from "@/lib/queries/contacts";
import { getCurrentUser } from "@/lib/auth/current-user";
import { isAtLeast } from "@/lib/auth/guards";
import { CONTACT_TYPE_LABELS } from "@/lib/labels";
import { CONTACT_TYPE } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Contatos encontrados — On'Haus Radar" };

function toNumber(value?: string) {
  const n = Number(value);
  return value && Number.isFinite(n) ? n : undefined;
}

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = toNumber(params.page) ?? 1;

  const [{ rows, total, pageCount }, user] = await Promise.all([
    listContacts({ contactType: params.tipo, page }),
    getCurrentUser(),
  ]);
  const canSeeDetails = user ? isAtLeast(user, "analista") : false;

  const filterFields: FilterField[] = [
    {
      type: "select",
      key: "tipo",
      label: "Tipo de contato",
      options: CONTACT_TYPE.map((t) => ({ label: CONTACT_TYPE_LABELS[t], value: t })),
    },
  ];

  const buildHref = (targetPage: number) => {
    const sp = new URLSearchParams(params as Record<string, string>);
    sp.set("page", String(targetPage));
    return `/contacts?${sp.toString()}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-2xl">Contatos encontrados</h1>
        <p className="text-sm text-muted-foreground">
          Contatos públicos coletados de anúncios externos. Nunca apresentados como proprietário sem confirmação.
        </p>
        {!canSeeDetails && (
          <p className="mt-1 text-xs text-status-warning">
            Telefone, e-mail e WhatsApp são visíveis apenas para papéis analista ou superior.
          </p>
        )}
      </div>

      <FiltersBar fields={filterFields} />

      {rows.length === 0 ? (
        <EmptyState icon={Contact} title="Nenhum contato encontrado" />
      ) : (
        <DataTable columns={getContactColumns(canSeeDetails)} data={rows} />
      )}

      <PaginationBar page={page} pageCount={pageCount} totalItems={total} buildHref={buildHref} />
    </div>
  );
}
