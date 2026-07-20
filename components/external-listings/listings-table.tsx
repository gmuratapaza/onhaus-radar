"use client";

import { DataTable } from "@/components/shared/data-table";
import { externalListingColumns } from "./columns";
import type { listExternalListings } from "@/lib/queries/external-listings";

export function ExternalListingsTable({ data }: { data: Awaited<ReturnType<typeof listExternalListings>>["rows"] }) {
  return <DataTable columns={externalListingColumns} data={data} />;
}
