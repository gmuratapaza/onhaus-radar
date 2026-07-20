"use client";

import { DataTable } from "@/components/shared/data-table";
import { matchColumns } from "./columns";
import type { listMatches } from "@/lib/queries/matches";

export function MatchesTable({ data }: { data: Awaited<ReturnType<typeof listMatches>>["rows"] }) {
  return <DataTable columns={matchColumns} data={data} />;
}
