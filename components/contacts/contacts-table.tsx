"use client";

import { DataTable } from "@/components/shared/data-table";
import { getContactColumns } from "./columns";
import type { listContacts } from "@/lib/queries/contacts";

export function ContactsTable({
  data,
  canSeeDetails,
}: {
  data: Awaited<ReturnType<typeof listContacts>>["rows"];
  canSeeDetails: boolean;
}) {
  return <DataTable columns={getContactColumns(canSeeDetails)} data={data} />;
}
