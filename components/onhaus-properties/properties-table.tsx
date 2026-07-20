"use client";

import { DataTable } from "@/components/shared/data-table";
import { onhausPropertyColumns } from "./columns";
import type { listOnhausProperties } from "@/lib/queries/onhaus-properties";

// Wrapper client-only: colunas do TanStack Table contêm funções de render
// (cell) e não podem atravessar a fronteira Server → Client como prop — por
// isso este componente importa `columns` localmente em vez de recebê-las de
// fora. A página (Server Component) só passa `data`, que é serializável.
export function OnhausPropertiesTable({ data }: { data: Awaited<ReturnType<typeof listOnhausProperties>>["rows"] }) {
  return <DataTable columns={onhausPropertyColumns} data={data} />;
}
